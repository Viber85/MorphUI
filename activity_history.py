"""Read-only, account-scoped migration of recoverable Steam activity."""
import datetime
import hashlib
import json
import re
import time
from pathlib import Path

TOKEN = re.compile(r'"((?:\\.|[^"\\])*)"|([{}])|//[^\n]*')
MIN_DATE = 1104537600000
MAX_SESSION = 24 * 3600000

def vdf(path):
    try:
        if path.stat().st_size > 32 * 1024 * 1024:
            return {}
        root = {}
        stack = [root]
        key = None
        for match in TOKEN.finditer(path.read_text(encoding="utf-8-sig", errors="replace")):
            value, brace = match.groups()
            if value is not None:
                if key is None:
                    key = value.lower()
                else:
                    stack[-1][key] = value
                    key = None
            elif brace == "{" and key is not None:
                child = {}
                stack[-1][key] = child
                stack.append(child)
                key = None
            elif brace == "}" and len(stack) > 1 and key is None:
                stack.pop()
            elif brace:
                return {}
        return root if len(stack) == 1 and key is None else {}
    except (OSError, ValueError):
        return {}

def node(d, *keys):
    for k in keys:
        d = d.get(k, {}) if isinstance(d, dict) else {}
    return d if isinstance(d, dict) else {}

def number(value):
    try:
        n = float(value)
        return n if 0 <= n < 1e12 else 0
    except (ValueError, TypeError, OverflowError):
        return 0

def stamp(value):
    # Steam timestamps may arrive in seconds or milliseconds. The duration
    # helper deliberately caps smaller values and must not validate dates.
    try:
        n = float(value)
        if not 0 < n < 4102444800000:
            return 0
        return int(n * 1000) if n < 1e11 else int(n)
    except (ValueError,TypeError,OverflowError):
        return 0

def app_id(value):
    try:
        n = int(value)
        if -0x80000000 <= n <= 0xffffffff:
            return n & 0xffffffff
        # Steam shortcut game IDs encode AppID in the upper 32 bits.
        if 0 < n <= 0xffffffffffffffff and n & 0xffffffff == 0x02000000:
            return n >> 32
    except (ValueError, TypeError):
        pass
    return 0

def ensure(db):
    db.execute("CREATE TABLE IF NOT EXISTS lifetime (key TEXT PRIMARY KEY, payload TEXT NOT NULL)")
    db.execute("CREATE TABLE IF NOT EXISTS history_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)")

def summary(db):
    ensure(db)
    return {"lifetime": [json.loads(r[0]) for r in db.execute("SELECT payload FROM lifetime")],
            "history": dict(db.execute("SELECT key,value FROM history_meta")).get("status", "Waiting for Steam library")}

def steam_root(home, account):
    roots = [Path(home)/".local/share/Steam", Path(home)/".steam/steam"]
    return next((r for r in roots if (r/"userdata"/account/"config/localconfig.vdf").is_file()), roots[0])

def single_account(root, account):
    users = node(vdf(root/"config/loginusers.vdf"), "users")
    ids = {str(int(k) & 0xffffffff) for k in users if k.isdigit()}
    try:
        folders = {p.name for p in (root/"userdata").iterdir() if p.is_dir() and p.name.isdigit() and p.name != "0"}
    except OSError:
        return False
    return ids == {account} and folders == {account}

def console_sessions(root):
    events = set()
    for name in ("console_log.txt","console_log.previous.txt","console_log.old.txt"):
        try:
            path=root/"logs"/name
            with path.open("rb") as stream:
                stream.seek(max(0,path.stat().st_size-8*1024*1024))
                content=stream.read(8*1024*1024).decode("utf-8",errors="replace")
        except OSError:
            continue
        for line in content.splitlines():
            m=re.match(r"\[(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)\].*?Game process (added|removed)\s*:\s*AppID\s+(-?\d+)\b.*?\bProcID\s+(\d+)\b",line,re.I)
            if not m:
                continue
            try:
                dt=datetime.datetime.strptime(m[1],"%Y-%m-%d %H:%M:%S")
                if dt.replace(fold=1).timestamp()!=dt.timestamp():
                    continue
                events.add((int(dt.timestamp()*1000),app_id(m[3]),int(m[4]),m[2].lower()))
            except (ValueError,OverflowError,OSError):
                continue
    active={}
    for t,app,pid,action in sorted(events):
        if not app:
            continue
        if action=="added":
            if app not in active:
                active[app]=(t,set())
            active[app][1].add(pid)
        elif app in active and pid in active[app][1]:
            start,pids=active[app]
            pids.remove(pid)
            if not pids:
                del active[app]
                yield app,start,t,"steam-log"

def log_sessions(root):
    # Explicit Steam running-list transitions only; never infer starts from
    # a removal or arbitrary process/command line. Rotated logs may overlap.
    events = set()
    for name in ("gameprocess_log.txt", "gameprocess_log.previous.txt", "gameprocess_log.old.txt"):
        try:
            path = root/"logs"/name
            with path.open("rb") as stream:
                stream.seek(max(0, path.stat().st_size - 8*1024*1024))
                content = stream.read(8*1024*1024).decode("utf-8", errors="replace")
        except OSError:
            continue
        for line in content.splitlines():
            m = re.match(r"\[(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)\].*?\b(Add|Remove)\s+(-?\d+)\s+(?:to|from)\s+running list\b", line, re.I)
            if not m:
                continue
            try:
                dt = datetime.datetime.strptime(m[1], "%Y-%m-%d %H:%M:%S")
                t = int(dt.timestamp()*1000)
                # Ambiguous local times during DST changes cannot be dated reliably.
                if dt.replace(fold=1).timestamp() != dt.timestamp():
                    continue
                events.add((t, app_id(m[3]), m[2].lower()))
            except (ValueError, OverflowError, OSError):
                continue
    active = {}
    for t, app, action in sorted(events):
        if not app:
            continue
        if action == "add":
            active.setdefault(app, t)
        else:
            start = active.pop(app, None)
            if start is not None:
                yield app, start, t, "steam-log"

def import_history(db, home, account, catalog, validate, now=None):
    now = int(time.time()*1000) if now is None else now
    ensure(db)
    # Once established, the historical window never expands into live capture.
    meta = dict(db.execute("SELECT key,value FROM history_meta"))
    cutoff = int(meta.get("cutoff", now))
    existing = [json.loads(r[0]) for r in db.execute("SELECT payload FROM sessions")]
    recorded = [s["start"] for s in existing if not s.get("origin")]
    if recorded:
        cutoff = min(cutoff, min(recorded))
    db.execute("INSERT OR REPLACE INTO history_meta VALUES('cutoff',?)", (str(cutoff),))
    root = steam_root(home, account)
    config = vdf(root/"userdata"/account/"config/localconfig.vdf")
    apps = node(config, "userlocalconfigstore", "software", "valve", "steam", "apps")
    native = {app_id(k):v for k,v in apps.items() if isinstance(v,dict)}
    identities = {}
    candidates = []
    previous = {r["key"]:r for r in summary(db)["lifetime"]}
    for entry in catalog[:15000]:
        if not isinstance(entry,dict) or type(entry.get("appId")) is not int or entry["appId"]<0:
            continue
        identity = {k:entry[k] for k in ("appId","key","title","source","poster") if k in entry}
        try:
            validate({**identity,"appId":identity["appId"] or 1,"id":"probe","start":1000,"end":2000,"spans":[[1000,2000]]})
        except (ValueError, KeyError, TypeError):
            continue
        app = identity["appId"]
        row = native.get(app,{}) if entry.get("native") is True else {}
        if entry.get("native") is True:
            identities[app] = identity
            cloud = node(row,"autocloud")
            candidates.append((app,stamp(cloud.get("lastlaunch")),stamp(cloud.get("lastexit")),"steam-cloud"))
        old = previous.get(identity["key"],{})
        ms = int(max(number(entry.get("minutes"))*60000, number(row.get("playtime"))*60000, number(old.get("ms"))))
        dates = [v for v in (stamp(entry.get("firstPlayed")),stamp(row.get("firstplayed")),stamp(row.get("firstplaytime")),stamp(row.get("first_playtime")),stamp(old.get("firstPlayed"))) if MIN_DATE<=v<=now]
        last = max(stamp(entry.get("lastPlayed")),stamp(row.get("lastplayed")),stamp(old.get("lastPlayed")))
        if ms or dates or MIN_DATE<=last<=now:
            saved = {**identity,"ms":ms,"firstPlayed":min(dates,default=0),"lastPlayed":last if MIN_DATE<=last<=now else 0}
            db.execute("INSERT OR REPLACE INTO lifetime VALUES(?,?)",(identity["key"],json.dumps(saved,ensure_ascii=False)))
            previous[identity["key"]] = saved
    # Global logs can contain activity from multiple accounts; never guess.
    safe_logs = single_account(root, account)
    if safe_logs:
        candidates = list(log_sessions(root)) + list(console_sessions(root)) + candidates
    intervals = {}
    for s in existing:
        for key in (s["appId"],s["key"]):
            intervals.setdefault(key,[]).append((s["start"],s["end"]))
    for app,a,b,origin in candidates:
        identity = identities.get(app)
        if not identity or not MIN_DATE<=a<b<=cutoff or not 30000<=b-a<=MAX_SESSION:
            continue
        if any(a<y and b>x for key in (app,identity["key"]) for x,y in intervals.get(key,[])):
            continue
        sid = "import-"+hashlib.sha256(f"{account}:{app}:{a}:{b}".encode()).hexdigest()[:32]
        row = validate({**identity,"id":sid,"start":a,"end":b,"spans":[[a,b]],"origin":origin})
        db.execute("INSERT OR IGNORE INTO sessions VALUES(?,?,?,?)",(sid,a,b,json.dumps(row,ensure_ascii=False)))
        for key in (app,identity["key"]):
            intervals.setdefault(key,[]).append((a,b))
    imported = sum(1 for _ in db.execute("SELECT id FROM sessions WHERE id LIKE 'import-%'"))
    status = f"{imported} imported sessions · {len(previous)} games with historical data"
    if not safe_logs:
        status += " · shared or unavailable Steam logs skipped"
    db.execute("INSERT OR REPLACE INTO history_meta VALUES('status',?)",(status,))
    return summary(db)

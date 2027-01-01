import asyncio
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import logging
import urllib.request
import urllib.error
import re

BASE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("morphui_updates", BASE / "updates.py")
updates = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updates)
log = logging.getLogger("MorphUI")

def settings_path():
    root = os.environ.get("DECKY_PLUGIN_SETTINGS_DIR")
    if not root:
        raise RuntimeError("Decky settings directory unavailable")
    return Path(root) / "settings.json"

def read_settings():
    path = settings_path()
    try:
        data = json.loads(path.read_text())
    except FileNotFoundError:
        # A first installation has no preference. A missing mount is transient.
        if not path.parent.is_dir() and path.parent.parent.is_dir():
            path.parent.mkdir(exist_ok=True)
        if not path.parent.is_dir():
            raise RuntimeError("Decky settings directory not ready")
        return {"missing": True}
    if not isinstance(data, dict) or type(data.get("enabled")) is not bool:
        raise ValueError("Invalid MorphUI Home setting")
    return {"enabled": data["enabled"]}

def _completed_path(account):
    if not isinstance(account, str) or not re.fullmatch(r"[0-9]{1,10}", account):
        raise ValueError("Invalid Steam account")
    return settings_path().parent / ("completed-" + account + ".json")

def _validate_completed(row):
    from datetime import date
    import math
    if not isinstance(row, dict):
        raise ValueError("Invalid completed game")
    allowed = {"key","source","gameId","providerId","title","poster","playtime","hltb","hltbExtras","hltbCompletionist","unlocked","total","firstPlayed","firstPlayedSource","completed"}
    if set(row) - allowed or row.get("source") not in ("steam","epic","gog","nonsteam"):
        raise ValueError("Invalid source")
    source = row["source"]
    game_id = row.get("gameId")
    if type(game_id) is not int or not -(2**31) <= game_id <= 2**32-1:
        raise ValueError("Invalid game ID")
    product = row.get("providerId")
    if source in ("gog","epic") and (not isinstance(product,str) or not product or len(product)>200):
        raise ValueError("Invalid external product")
    key = source + ":" + (product if source in ("gog","epic") else str(game_id & 0xffffffff))
    if row.get("key") != key or not isinstance(row.get("title"),str) or not 1<=len(row["title"].strip())<=500:
        raise ValueError("Invalid game identity")
    if "poster" in row and (not isinstance(row["poster"],str) or not row["poster"].startswith(("https://","http://")) or len(row["poster"])>4096):
        raise ValueError("Invalid artwork")
    for field in ("playtime","hltb","hltbExtras","hltbCompletionist","unlocked","total"):
        value = row.get(field)
        if value is not None and (type(value) not in (int,float) or not math.isfinite(value) or not 0<=value<=100000000 or field in ("unlocked","total") and int(value)!=value):
            raise ValueError("Invalid game statistics")
    if row.get("unlocked") is not None and row.get("total") is not None and row["unlocked"]>row["total"]:
        raise ValueError("Invalid achievement counts")
    raw_completed = row.get("completed")
    if not isinstance(raw_completed,str):
        raise ValueError("Invalid completion date")
    completed = date.fromisoformat(raw_completed) if raw_completed else None
    if completed and (completed.isoformat()!=raw_completed or completed>date.today()):
        raise ValueError("Invalid completion date")
    first = row.get("firstPlayed","")
    if row.get("firstPlayedSource") not in (None,"recorded","achievement"):
        raise ValueError("Invalid first played source")
    if first and (date.fromisoformat(first).isoformat()!=first or completed and date.fromisoformat(first)>completed):
        raise ValueError("Invalid first played date")
    return row

def _read_completed(account):
    path = _completed_path(account)
    try:
        rows = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        if not path.parent.is_dir():
            raise RuntimeError("Decky settings directory unavailable")
        return []
    if not isinstance(rows,list) or len(rows)>10000:
        raise ValueError("Invalid completed games file")
    return [_validate_completed(row) for row in rows]

def _write_completed(account, rows):
    path = _completed_path(account)
    if not isinstance(rows,list) or len(rows)>10000:
        raise ValueError("Invalid completed games")
    rows = [_validate_completed(row) for row in rows]
    if len({r["key"] for r in rows}) != len(rows):
        raise ValueError("Duplicate completed games")
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".completed-")
    try:
        with os.fdopen(fd,"w",encoding="utf-8") as stream:
            json.dump(rows,stream,ensure_ascii=False)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)
    return rows

def _activity_db(account):
    import sqlite3
    if not isinstance(account,str) or not re.fullmatch(r"[0-9]{1,10}",account):
        raise ValueError("Invalid Steam account")
    path=settings_path().parent / ("activity-" + account + ".sqlite3")
    db=sqlite3.connect(path,timeout=5)
    db.execute("CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, start INTEGER NOT NULL, end INTEGER NOT NULL, payload TEXT NOT NULL)")
    db.execute("CREATE INDEX IF NOT EXISTS activity_range ON sessions(start,end)")
    return db

def _validate_activity(row):
    if not isinstance(row,dict) or not re.fullmatch(r"[a-zA-Z0-9_-]{1,100}",str(row.get("id",""))):
        raise ValueError("Invalid session ID")
    if row.get("source") not in ("steam","gog","epic","nonsteam") or type(row.get("appId")) is not int or not 0<row["appId"]<=0xffffffff:
        raise ValueError("Invalid game source")
    if not isinstance(row.get("key"),str) or not row["key"].startswith(row["source"]+":") or not 1<=len(row["key"])<=300:
        raise ValueError("Invalid game key")
    if not isinstance(row.get("title"),str) or not 1<=len(row["title"])<=500:
        raise ValueError("Invalid game title")
    if "poster" in row and (not isinstance(row["poster"],str) or not row["poster"].startswith(("https://","http://")) or len(row["poster"])>4096):
        raise ValueError("Invalid artwork")
    a,b=row.get("start"),row.get("end")
    if type(a) is not int or type(b) is not int or not 0<a<b<4102444800000:
        raise ValueError("Invalid session dates")
    spans=row.get("spans")
    if not isinstance(spans,list) or not 1<=len(spans)<=100000:
        raise ValueError("Invalid intervals")
    prior=a
    for span in spans:
        if not isinstance(span,list) or len(span)!=2 or any(type(v) is not int for v in span) or not prior<=span[0]<span[1]<=b:
            raise ValueError("Overlapping or invalid interval")
        prior=span[1]
    if prior!=b:
        raise ValueError("Invalid session end")
    if row.get("origin") not in (None,"steam-log","steam-cloud"):
        raise ValueError("Invalid history origin")
    return row

def _save_activity(account,rows):
    import contextlib
    if not isinstance(rows,list) or len(rows)>500:
        raise ValueError("Invalid session batch")
    values=[_validate_activity(row) for row in rows]
    with contextlib.closing(_activity_db(account)) as db, db:
        db.executemany("INSERT INTO sessions(id,start,end,payload) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET end=excluded.end,payload=excluded.payload WHERE excluded.end >= sessions.end AND excluded.start = sessions.start",
            [(r["id"],r["start"],r["end"],json.dumps(r,ensure_ascii=False,separators=(",",":"))) for r in values])
    return len(values)

def _load_activity(account,start,end):
    import contextlib
    if type(start) is not int or type(end) is not int or not 0<=start<end<=4102444800000:
        raise ValueError("Invalid activity range")
    with contextlib.closing(_activity_db(account)) as db:
        return [json.loads(row[0]) for row in db.execute("SELECT payload FROM sessions WHERE start < ? AND end > ? ORDER BY start DESC",(end,start))]

def _import_activity_history(account,home,catalog):
    import contextlib
    if not isinstance(catalog,list) or len(catalog)>15000:
        raise ValueError("Invalid activity catalog")
    with contextlib.closing(_activity_db(account)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        return activity_history.import_history(db,home,account,catalog,_validate_activity)

def _activity_summary(account,start,end):
    import contextlib
    rows=_load_activity(account,start,end)
    with contextlib.closing(_activity_db(account)) as db:
        return {"sessions":rows,**activity_history.summary(db)}

def bundled(name):
    module_spec = importlib.util.spec_from_file_location("morphui_" + name, BASE / (name + ".py"))
    module = importlib.util.module_from_spec(module_spec)
    module_spec.loader.exec_module(module)
    return module

pacing = bundled("download_pacing")
activity_history = bundled("activity_history")
hltb = bundled("hltb")
protondb = bundled("protondb")
system_status = bundled("system_status")
# Optional Store dependencies must never prevent Decky from starting the plugin.
_store = None

def lookup_store(appid):
    global _store
    if _store is None:
        try:
            _store = bundled("store_metadata")
        except Exception:
            log.exception("Store metadata unavailable, keeping Home and settings active")
            return {}
    try:
        return _store.lookup(appid)
    except Exception:
        log.exception("Store lookup failed for %s", appid)
        return {}

cache_root = Path(os.environ.get("DECKY_PLUGIN_RUNTIME_DIR") or os.environ.get("DECKY_PLUGIN_SETTINGS_DIR") or str(BASE))
hltb_service = hltb.HltbService(cache_root / "hltb.json")
proton_service = protondb.ProtonDBService(cache_root / "proton.json")

def _steamgriddb_config_dir():
    return settings_path().parent

def _steamgriddb_cache_path():
    return cache_root / "steamgriddb_artwork_cache.json"

def _load_steamgriddb():
    return _sgdb

def _load_gog():
    return _gog

def _read_art_preferences():
    try:
        value = json.loads((_steamgriddb_config_dir() / "artwork.json").read_text())
        return value if isinstance(value, dict) else {}
    except (OSError, ValueError):
        return {}

def _write_art_preferences(saved):
    path = (_steamgriddb_config_dir() / "artwork.json")
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".artwork-")
    try:
        with os.fdopen(fd, "w") as file:
            json.dump(saved, file)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)

_sgdb = bundled("steamgriddb")
_gog = bundled("gog")
_phone = None

def _download_limit(rule, gaming):
    limit=rule.get("limit",0)
    if type(limit) not in (int,float) or not 0.1<=limit<=1000:
        limit=0
    ceiling=rule.get("gamingLimit",2)
    if type(ceiling) not in (int,float) or not 0.1<=ceiling<=1000:
        ceiling=2
    return min(limit or ceiling,ceiling) if gaming and rule.get("background") else limit


def _meter(state, transfer, limit, now):
    # Measure bytes actually passed through the transfer, independently of
    # extractor and download progress messages. No clipped or simulated rates.
    if not transfer or not limit or transfer.limit!=limit:
        state.pop("limit_mib",None)
        state.pop("measured_mib",None)
        state.pop("meter_sample",None)
    if transfer:
        transfer.limit=limit
    if not limit:
        state.pop("limit_unavailable",None)
        return
    if not transfer:
        state["limit_unavailable"]=True
        return
    amount=transfer.received
    if not amount:
        return
    state["limit_mib"]=limit
    before=state.get("meter_sample")
    if not before or now-before[0]>=1:
        state["measured_mib"]=(amount-before[1])/(now-before[0])/1048576 if before else None
        state["meter_sample"]=(now,amount)


def _disk_label(path):
    if not path: return ""
    import subprocess
    try:
        path=Path(path)
        while not path.exists() and path.parent!=path: path=path.parent
        source=subprocess.check_output(["/usr/bin/findmnt","-no","SOURCE","-T",str(path)],timeout=1,stderr=subprocess.DEVNULL,text=True)
        if source.startswith("/dev/mmcblk"): return "microSD"
        if source.startswith("/dev/nvme"): return "SSD"
    except (OSError,subprocess.SubprocessError): pass
    try:
        device=os.stat(path).st_dev
        sysdev=Path("/sys/dev/block")/(str(os.major(device))+":"+str(os.minor(device)))
        real=sysdev.resolve()
        if any(part.startswith("mmcblk") for part in real.parts): return "microSD"
        if any(part.startswith("nvme") for part in real.parts): return "SSD"
        if (real.parent/"queue/rotational").read_text().strip()=="0": return "SSD"
    except OSError: pass
    return ""

def _shortcut_products(home,account):
    import hashlib
    if not re.fullmatch(r"[0-9]{1,10}",account): return {}
    base=Path(home)/".local/share/morphui"
    digest=hashlib.sha256(account.encode("ascii")).hexdigest()[:24]
    found={}
    for provider,folder,pattern in (("epic",base/"legendary"/account,"morph-shortcut-*.json"),
                                    ("gog",base/"gog-launch"/digest,"*/*.json")):
        for path in folder.glob(pattern):
            try:
                if path.is_symlink() or path.parent.is_symlink() or not path.is_file() or path.stat().st_size>8192: continue
                row=json.loads(path.read_text(encoding="utf-8"))
                if not isinstance(row,dict): continue
                app=row.get("app_id")
                if type(app)!=int or not 0x80000000<=app<=0xffffffff: continue
                if provider=="gog":
                    product=path.parent.name
                    if row.get("account")!=digest or row.get("product")!=product: continue
                else:
                    product=path.stem[len("morph-shortcut-"):]
                found.setdefault(str(app),set()).add((provider,product))
            except (OSError,ValueError): continue
    return {app:next(iter(items)) for app,items in found.items() if len(items)==1}


class Plugin:
    def _backup_manager(self):
        manager = bundled("backup_manager")
        storage = self._gog_installer()
        home,user=storage._home()
        root=settings_path().parent
        root.mkdir(parents=True,exist_ok=True)
        cache_root.mkdir(parents=True,exist_ok=True)
        return manager.Manager(root,cache_root,home,user,storage._locations(),
            updates.installed_version(BASE / "package.json"),
            {"tabs":bundled("library_tabs").validate,"completed":_validate_completed,
             "layout":self._appearance_layout_id,"session":_validate_activity,
             "activity_db":_activity_db,"epic_folder":bundled("epic_install")._folder_name})

    async def _backup_call(self,operation,*args):
        if not hasattr(self,"_backup_lock"):
            self._backup_lock=asyncio.Lock()
        try:
            async with self._backup_lock:
                def run():
                    manager=self._backup_manager()
                    if operation=="restore":
                        for mod in (getattr(self,"_gog_install",None),getattr(self,"_epic_install",None)):
                            if mod:
                                with mod._LOCK:
                                    if any(p.poll() is None for p in mod._JOBS.values()):
                                        raise ValueError("Finish or cancel active installations before restoring.")
                    result=getattr(manager,operation)(*args)
                    return {"ok":True,"result":result}
                reply=await asyncio.to_thread(run)
                if operation=="restore":
                    # Services retain public caches in memory. Reload the
                    # restored data instead of later overwriting it with old cache.
                    global hltb_service,proton_service
                    try:
                        hltb_service=hltb.HltbService(cache_root/"hltb.json")
                        proton_service=protondb.ProtonDBService(cache_root/"proton.json")
                        self._steamgriddb_service=None
                    except Exception:
                        log.warning("Restored public caches will load after Decky restarts")
                return reply
        except Exception as exc:
            log.warning("Backup %s failed: %s",operation,type(exc).__name__)
            return {"ok":False,"reason":str(exc)[:180]}

    async def backup_destinations(self):
        return await self._backup_call("destinations")

    async def backup_list(self,destination:str,account:str):
        return await self._backup_call("list",destination,account)

    async def backup_create(self,destination:str,account:str,categories:list,local:dict,automatic:bool=False):
        return await self._backup_call("create",destination,account,categories,local,"auto" if automatic else "backup")

    async def backup_inspect(self,destination:str,name:str,account:str):
        return await self._backup_call("inspect",destination,name,account)

    async def backup_restore(self,destination:str,name:str,account:str,sha:str,categories:list,local:dict,live_shortcuts:list):
        return await self._backup_call("restore",destination,name,account,sha,categories,local,live_shortcuts)

    async def get_shortcut_products(self, account: str):
        home,_=self._gog_installer()._home()
        return await asyncio.to_thread(_shortcut_products,home,account)

    async def download_disks(self, ids: list):
        def read():
            home,_=self._gog_installer()._home()
            roots=[home/".local/share/Steam/steamapps",home/".steam/steam/steamapps"]
            result={}
            for loc in self._gog_installer()._locations():
                if loc["key"].startswith("sd:"):
                    mount=Path(loc["path"]).parent.parent
                    roots.extend([mount/"steamapps",mount/"SteamLibrary/steamapps"])
            for i in ids[:100]:
                if type(i)!=int or not 0<i<2147483648: continue
                for root in roots:
                    if not ((root/"downloading"/str(i)).is_dir() or (root/("appmanifest_"+str(i)+".acf")).is_file()): continue
                    result[str(i)]=_disk_label(root)
                    if result[str(i)]: break
            return result
        return await asyncio.to_thread(read)

    async def download_storage(self):
        def read():
            result=[]
            for loc in self._gog_installer()._locations():
                root=Path(loc["path"])
                while not root.exists() and root!=root.parent:
                    root=root.parent
                try:
                    stat=os.statvfs(root)
                except OSError:
                    continue
                total=stat.f_blocks*stat.f_frsize
                if total:
                    result.append({"label":"Internal SSD" if loc["key"]=="internal" else
                                   ("microSD" if _disk_label(root)=="microSD" else loc["key"][3:]),
                                   "total":total,"free":stat.f_bavail*stat.f_frsize,
                                   "used":total-stat.f_bfree*stat.f_frsize})
            return result
        return await asyncio.to_thread(read)

    async def download_activity(self, account: str, measure: bool):
        if not re.fullmatch(r"[0-9]{1,10}",account):
            raise ValueError("Invalid user")
        rows=[]
        for name,mod in (("epic",getattr(self,"_epic_install",None)),("gog",getattr(self,"_gog_install",None))):
            if not mod: continue
            with mod._LOCK:
                for key,state in mod._STATES.items():
                    if key[0]!=account: continue
                    job=mod._JOBS.get(key)
                    rows.append({"store":name,"id":key[1],"status":state["status"],
                                 "time":state.get("finished_at",0),"pid":job.pid if job else None})
        # Process I/O only while the chart is visible. Never report whole-device traffic.
        def sample(pid):
            try:
                base=Path("/proc")/str(pid)
                ids=[str(pid)]+(base/"task"/str(pid)/"children").read_text().split()
                total=0
                for child in ids:
                    data=(Path("/proc")/child/"io").read_text()
                    total+=int(re.search(r"^write_bytes: (\d+)",data,re.M)[1])
                return total
            except (OSError,ValueError,TypeError):
                return None
        for row in rows:
            pid=row.pop("pid")
            if pid and measure:
                row["written"]=await asyncio.to_thread(sample,pid)
        return rows

    def _pacer(self, provider, account, env):
        import time
        owner,gaming,_,_,rules,stamp=getattr(self,"_dm",("",False,False,False,{},0))
        limit=_download_limit(rules.get(provider,{}),gaming and time.monotonic()-stamp<=15) if owner==account else 0
        transfer=pacing.Transfer(limit)
        return transfer if transfer.start(env) else None

    async def download_policy(self, account:str, gaming:bool, steam:bool, prevent:bool, policies:dict):
        import time
        if not re.fullmatch(r"[0-9]{1,10}",account): return False
        self._dm=(account,gaming,steam,prevent,policies,time.monotonic())
        if not getattr(self,"_dm_task",None) or self._dm_task.done():
            self._dm_task=asyncio.create_task(self._download_loop())
        return not getattr(self,"_dm_error",False)

    async def _download_loop(self):
        import time, signal
        sleeper=None
        owned={}
        self._dm_error=False
        try:
            while True:
                account,gaming,steam,prevent,policies,stamp=self._dm
                if time.monotonic()-stamp>15:
                    # No stale gaming pauses or power policy. Retain the saved
                    # normal limit while a job is still running in background.
                    gaming=prevent=steam=False
                    policies={k:{"limit":v.get("limit",0)} for k,v in policies.items()}
                    if not any(getattr(m,"_JOBS",{}) for m in (getattr(self,"_epic_install",None),getattr(self,"_gog_install",None))): break
                if not prevent and not any(o.get("pause") or o.get("limit") or o.get("background") for o in policies.values()): break
                active=steam
                live=set()
                for name,mod in (("epic",getattr(self,"_epic_install",None)),("gog",getattr(self,"_gog_install",None))):
                    if not mod: continue
                    opts=policies.get(name,{})
                    limit=_download_limit(opts,gaming)
                    with mod._LOCK:
                        for key,proc in list(mod._JOBS.items()):
                            state=mod._STATES.get(key,{})
                            if proc.poll() is not None: continue
                            live.add(proc)
                            if state.get("status")=="paused":
                                state["policy_hold"]=state["gaming_pause"]=False
                                owned.pop(proc,None)
                                state.pop("meter_sample",None)
                                state.pop("measured_mib",None)
                                continue
                            current=key[0]==account and state.get("status")=="downloading" and not state.get("cancel_requested")
                            pause=current and gaming and opts.get("pause")
                            # Each downloader starts its own session. Lower only this job's
                            # scheduling priority, never that of Steam, Decky or the game.
                            # The change expires with the worker, even after a plugin reload.
                            if current and gaming and opts.get("background") and not state.get("low_priority"):
                                try:
                                    if os.getpgid(proc.pid)==proc.pid and os.getpriority(os.PRIO_PGRP,proc.pid)<10:
                                        os.setpriority(os.PRIO_PGRP,proc.pid,10)
                                    state["low_priority"]=True
                                except OSError:
                                    state["low_priority"]="unsupported"
                            hold=pause
                            if current and not pause:
                                active=True
                            _meter(state,getattr(proc,"pacer",None),limit if current else 0,time.monotonic())
                            try:
                                if hold and proc not in owned:
                                    os.killpg(proc.pid,signal.SIGSTOP)
                                    owned[proc]=(mod,key)
                                elif not hold and proc in owned:
                                    os.killpg(proc.pid,signal.SIGCONT)
                                    owned.pop(proc,None)
                                state["policy_hold"]=bool(hold)
                                state["gaming_pause"]=bool(pause)
                            except ProcessLookupError: pass
                for p in set(owned)-live: owned.pop(p,None)
                if sleeper and sleeper.returncode is not None:
                    self._dm_error=True
                    sleeper=None
                if prevent and active and not sleeper and not self._dm_error:
                    try:
                        sleeper=await asyncio.create_subprocess_exec("/usr/bin/systemd-inhibit","--what=idle","--mode=block","--who=MorphUI","--why=Downloads active","/usr/bin/cat",stdin=asyncio.subprocess.PIPE,stdout=asyncio.subprocess.DEVNULL)
                    except OSError: self._dm_error=True
                if sleeper and not (prevent and active):
                    sleeper.stdin.close()
                    await sleeper.wait()
                    sleeper=None
                if not prevent: self._dm_error=False
                await asyncio.sleep(.25 if live else 1)
        finally:
            for mod in (getattr(self,"_epic_install",None),getattr(self,"_gog_install",None)):
                if mod:
                    with mod._LOCK:
                        for key,proc in mod._JOBS.items():
                            _meter(mod._STATES.get(key,{}),getattr(proc,"pacer",None),0,time.monotonic())
            for proc,(mod,key) in owned.items():
                with mod._LOCK:
                    state=mod._STATES.get(key,{})
                    state["policy_hold"]=state["gaming_pause"]=False
                    if proc.poll() is None and state.get("status")!="paused":
                        try: os.killpg(proc.pid,signal.SIGCONT)
                        except ProcessLookupError: pass
            if sleeper: sleeper.stdin.close()


    def _read_saved_colors(self):
        path = settings_path().parent / "saved-colors.json"
        try:
            colors = json.loads(path.read_text())
        except FileNotFoundError:
            return []
        if not isinstance(colors, list) or len(colors) > 12 or any(
            not isinstance(color, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", color)
            for color in colors
        ):
            raise ValueError("Invalid saved color palette")
        return list(dict.fromkeys(color.lower() for color in colors))

    async def get_saved_colors(self):
        try:
            return {"ok": True, "colors": self._read_saved_colors()}
        except (OSError, ValueError, RuntimeError) as e:
            return {"ok": False, "reason": str(e)[:120]}

    async def update_saved_color(self, action: str, color: str):
        try:
            if action not in ("add", "remove") or not isinstance(color, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
                raise ValueError("Invalid saved color")
            colors = self._read_saved_colors()
            color = color.lower()
            if action == "add":
                if color in colors:
                    return {"ok": True, "colors": colors}
                if len(colors) >= 12:
                    raise ValueError("Palette is full (12 colors)")
                colors.append(color)
            elif color in colors:
                colors.remove(color)
            else:
                return {"ok": True, "colors": colors}
            path = settings_path().parent / "saved-colors.json"
            path.parent.mkdir(parents=True, exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".saved-colors-")
            try:
                with os.fdopen(fd, "w") as stream:
                    json.dump(colors, stream)
                os.replace(tmp, path)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
            return {"ok": True, "colors": colors}
        except (OSError, ValueError, RuntimeError) as e:
            return {"ok": False, "reason": str(e)[:120]}

    _appearance_geometry = {"cardSize": 100, "cardRadius": -1, "cardGap": 100,
                            "cardGapX": 100, "cardGapY": 100, "cardShape": "default",
                            "cardOutlineWidth": 1, "playOutlineWidth": 1,
                            "cardSkew": 0, "cardSkewHomeOnly": True}

    @staticmethod
    def _appearance_layout_id(layout_id):
        if not isinstance(layout_id, str) or not re.fullmatch(r"[a-z][a-z0-9-]{0,39}", layout_id):
            raise ValueError("Invalid appearance layout")
        return layout_id

    @staticmethod
    def _read_appearance_file(path):
        try:
            data = json.loads(path.read_text())
        except FileNotFoundError:
            data = {}
        if not isinstance(data, dict):
            raise ValueError("Invalid appearance")
        profiles = data.pop("layoutGeometry", {})
        if not isinstance(profiles, dict):
            raise ValueError("Invalid layout appearance")
        return data, profiles

    async def get_home_layout(self):
        try:
            path = settings_path().parent / "home-layout.json"
            try:
                value = json.loads(path.read_text())
            except FileNotFoundError:
                return {"ok": True, "layout": "classic"}
            if not isinstance(value, dict):
                raise ValueError("Invalid Home layout setting")
            return {"ok": True, "layout": self._appearance_layout_id(value.get("layout"))}
        except (OSError, ValueError, RuntimeError) as e:
            return {"ok": False, "reason": str(e)[:120]}

    async def save_home_layout(self, layout_id: str):
        try:
            layout_id = self._appearance_layout_id(layout_id)
            path = settings_path().parent / "home-layout.json"
            path.parent.mkdir(parents=True, exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".home-layout-")
            try:
                with os.fdopen(fd, "w") as stream:
                    json.dump({"layout": layout_id}, stream)
                os.replace(tmp, path)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
            return {"ok": True, "layout": layout_id}
        except (OSError, ValueError, RuntimeError) as e:
            return {"ok": False, "reason": str(e)[:120]}

    async def get_appearance(self, layout_id: str = "classic"):
        try:
            layout_id = self._appearance_layout_id(layout_id)
            path = settings_path().parent / "appearance.json"
            data, profiles = self._read_appearance_file(path)
            if layout_id != "classic":
                geometry = profiles.get(layout_id, {})
                if not isinstance(geometry, dict):
                    raise ValueError("Invalid layout appearance")
                layout_defaults = {"ribbon": {"cardOutlineWidth": 3, "playOutlineWidth": 2}, "coverflow": {"cardOutlineWidth": 4}, "immersive": {"playOutlineWidth": 3}}
                data = {**data, **self._appearance_geometry, **layout_defaults.get(layout_id, {}),
                        **{k: v for k, v in geometry.items() if k in self._appearance_geometry}}
            return {"ok": True, "appearance": data}
        except (OSError, ValueError, RuntimeError) as e:
            return {"ok": False, "reason": str(e)[:120]}

    async def save_appearance(self, appearance: dict, layout_id: str = "classic"):
        try:
            layout_id = self._appearance_layout_id(layout_id)
            keys = ("accent", "background", "surface", "primary", "secondary", "cardOutline", "playOutline", "statsColor", "screenshotOutline", "detailOutline", "buttonOutline")
            if isinstance(appearance, dict):
                appearance = {**appearance, "cardOutline": appearance.get("cardOutline", ""), "playOutline": appearance.get("playOutline", ""),
                              "cardOutlineWidth": appearance.get("cardOutlineWidth", 1), "playOutlineWidth": appearance.get("playOutlineWidth", 1),
                              "statsColor": appearance.get("statsColor", ""), "statsOpacity": appearance.get("statsOpacity", -1),
                              "screenshotOutline": appearance.get("screenshotOutline", ""), "screenshotOutlineWidth": appearance.get("screenshotOutlineWidth", 1),
                              "detailOutline": appearance.get("detailOutline", ""), "detailOutlineWidth": appearance.get("detailOutlineWidth", 1),
                              "buttonOutline": appearance.get("buttonOutline", ""), "buttonOutlineWidth": appearance.get("buttonOutlineWidth", 2),
                              "cardSkew": appearance.get("cardSkew", 0), "cardSkewHomeOnly": appearance.get("cardSkewHomeOnly", True)}
            if isinstance(appearance, dict) and "menuFocus" not in appearance:
                appearance = {**appearance, "menuFocus": "line"}
            if isinstance(appearance, dict) and ("cardGapX" in appearance or "cardGapY" in appearance):
                appearance = {**appearance, "cardGapX": appearance.get("cardGapX", appearance.get("cardGap")), "cardGapY": appearance.get("cardGapY", appearance.get("cardGap"))}
                if any(type(appearance[k]) is not int or not 0 <= appearance[k] <= 150 for k in ("cardGapX", "cardGapY")):
                    raise ValueError("Invalid appearance spacing")
            if not isinstance(appearance, dict) or set(appearance) - {"cardGapX", "cardGapY", "motion"} != set(keys) | {"cardSize", "cardRadius", "cardGap", "cardShape", "menuFocus", "cardOutlineWidth", "playOutlineWidth", "statsOpacity", "screenshotOutlineWidth", "detailOutlineWidth", "buttonOutlineWidth", "cardSkew", "cardSkewHomeOnly"} or type(appearance["cardSkewHomeOnly"]) is not bool or any(not isinstance(appearance[k], str) or (appearance[k] != "" and not re.fullmatch(r"#[0-9a-fA-F]{6}", appearance[k])) for k in keys) or any(type(appearance[k]) is not int or not lo <= appearance[k] <= hi for k, lo, hi in (("cardSkew", -15, 15), ("cardSize", 80, 120), ("cardRadius", -1, 20), ("cardOutlineWidth", 0, 6), ("playOutlineWidth", 0, 6), ("statsOpacity", -1, 100), ("screenshotOutlineWidth", 0, 6), ("detailOutlineWidth", 0, 6), ("buttonOutlineWidth", 0, 6), ("cardGap", 50, 150))) or appearance["cardShape"] not in ("default", "poster", "square", "wide") or appearance["menuFocus"] not in ("line", "full"):
                raise ValueError("Invalid appearance")
            path = settings_path().parent / "appearance.json"
            previous, profiles = self._read_appearance_file(path)
            if "motion" in appearance:
                bundled("backup_manager").validate_motion(appearance["motion"])
            if layout_id == "classic":
                data = dict(appearance)
            else:
                geometry = {k: v for k, v in appearance.items() if k in self._appearance_geometry}
                if "cardGapX" not in geometry:
                    geometry["cardGapX"] = geometry["cardGap"]
                if "cardGapY" not in geometry:
                    geometry["cardGapY"] = geometry["cardGap"]
                profiles[layout_id] = geometry
                data = {**previous, **{k: v for k, v in appearance.items() if k not in self._appearance_geometry}}
            if profiles:
                data["layoutGeometry"] = profiles
            path.parent.mkdir(parents=True, exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".appearance-")
            try:
                with os.fdopen(fd, "w") as stream:
                    json.dump(data, stream)
                os.replace(tmp, path)
            finally:
                if os.path.exists(tmp):
                    os.unlink(tmp)
            return {"ok": True, "appearance": appearance}
        except (OSError, ValueError, RuntimeError) as e:
            return {"ok": False, "reason": str(e)[:120]}

    async def save_activity_sessions(self, account_id: str, rows: list):
        try:
            return {"ok": True, "count": await asyncio.to_thread(_save_activity,account_id,rows)}
        except Exception as exc:
            return {"ok": False, "reason": str(exc)}

    async def import_activity_history(self, account_id: str, catalog: list):
        try:
            home,_=self._gog_installer()._home()
            return {"ok":True,**await asyncio.to_thread(_import_activity_history,account_id,home,catalog)}
        except Exception as exc:
            log.warning("Activity history import failed: %s",exc)
            return {"ok":False,"reason":str(exc)}

    async def get_game_activity(self, account_id: str, start: int, end: int):
        try:
            return {"ok": True, **await asyncio.to_thread(_activity_summary,account_id,start,end)}
        except Exception as exc:
            return {"ok": False,"reason": str(exc)}

    async def get_completed_games(self, account_id: str):
        try:
            return {"ok": True, "entries": _read_completed(account_id)}
        except Exception as exc:
            return {"ok": False, "reason": str(exc)}

    async def backfill_completed_dates(self, account_id: str, candidates: list):
        try:
            if not isinstance(candidates,list) or len(candidates)>10000:
                raise ValueError("Invalid date candidates")
            by_key={c["key"]:c for c in candidates if isinstance(c,dict) and isinstance(c.get("key"),str)}
            rows=_read_completed(account_id)
            changed=False
            for i,row in enumerate(rows):
                c=by_key.get(row["key"])
                if not c or not c.get("firstPlayed") or row.get("firstPlayed") and (not row.get("firstPlayedSource") or c.get("firstPlayedSource")):
                    continue
                updated={**row,"firstPlayed":c["firstPlayed"]}
                if c.get("firstPlayedSource"):
                    updated["firstPlayedSource"]=c["firstPlayedSource"]
                else:
                    updated.pop("firstPlayedSource",None)
                try:
                    _validate_completed(updated)
                except (ValueError,TypeError,KeyError):
                    continue
                rows[i]=updated
                changed=True
            return {"ok":True,"entries":_write_completed(account_id,rows) if changed else rows}
        except Exception as exc:
            return {"ok":False,"reason":str(exc)}

    async def backfill_completed_hltb(self, account_id: str, candidates: list):
        """Fill only unknown HLTB fields in the current saved snapshot.
        Do not resurrect deleted entries or overwrite manual values."""
        try:
            if not isinstance(candidates, list) or len(candidates) > 10000:
                raise ValueError("Invalid HLTB candidates")
            by_key = {c["key"]: c for c in candidates if isinstance(c, dict) and isinstance(c.get("key"), str)}
            rows = _read_completed(account_id)
            changed = False
            for i, row in enumerate(rows):
                c = by_key.get(row["key"])
                if not c:
                    continue
                updated = dict(row)
                for field in ("hltb", "hltbExtras", "hltbCompletionist"):
                    value = c.get(field)
                    if row.get(field) is None and type(value) in (int, float) and 0 < value <= 100000000:
                        updated[field] = value
                if updated != row:
                    _validate_completed(updated)
                    rows[i] = updated
                    changed = True
            return {"ok": True, "entries": _write_completed(account_id, rows) if changed else rows}
        except Exception as exc:
            return {"ok": False, "reason": str(exc)}

    async def save_completed_games(self, account_id: str, entries: list):
        try:
            return {"ok": True, "entries": _write_completed(account_id, entries)}
        except Exception as exc:
            return {"ok": False, "reason": str(exc)}

    async def get_library_tabs(self, account_id: str):
        return await asyncio.to_thread(bundled("library_tabs").load, account_id)

    async def save_library_tabs(self, account_id: str, tabs: list):
        return await asyncio.to_thread(bundled("library_tabs").save, account_id, tabs)

    _steamgriddb_service = None

    def _phone_provider(self):
        global _phone
        if _phone is None:
            _phone = bundled("gog_phone")
        return _phone

    async def get_steamgriddb_settings(self):
        """Never expose the actual key to CEF, even during diagnostics."""
        try:
            provider = _load_steamgriddb()
            configured = bool(provider.read_key(_steamgriddb_config_dir()))
            enabled = _read_art_preferences().get("steamgriddb_enabled", True) is True
            return {"enabled": enabled, "has_key": configured}
        except (OSError, RuntimeError):
            return {"enabled": False, "has_key": False}

    async def set_steamgriddb_key(self, key: str):
        if type(key) is not str:
            return {"ok": False, "code": "invalid_format", "reason": "Key format invalid"}
        try:
            provider = _load_steamgriddb()
        except (OSError, RuntimeError, ValueError):
            return {"ok": False, "code": "plugin_error",
                    "reason": "SteamGridDB backend unavailable. Reinstall plugin"}
        token = key.strip()
        if not provider.valid_key(token):
            return {"ok": False, "code": "invalid_format", "reason": "Key format invalid"}
        explanations = {
            "invalid_key": "SteamGridDB rejected the API key (HTTP 401). Generate a new key",
            "access_forbidden": "SteamGridDB refused API access (HTTP 403). Check permissions or service status",
            "rate_limited": "SteamGridDB rate limit (HTTP 429). Try again later",
            "api_not_found": "SteamGridDB API endpoint not found (HTTP 404)",
            "provider_unavailable": "SteamGridDB server temporarily unavailable (HTTP 5xx)",
            "api_http_error": "SteamGridDB returned an unexpected HTTP error",
            "ssl_certificate": "SSL certificate verification failed. Check system date/time and Decky CA trust",
            "timeout": "SteamGridDB connection timed out",
            "connection": "Connection to SteamGridDB was interrupted",
            "network": "Could not reach SteamGridDB. Check the network or DNS",
            "invalid_response": "SteamGridDB response was not valid JSON",
            "api_rejected": "SteamGridDB API rejected the verification request",
            "unknown": "SteamGridDB verification failed",
        }
        try:
            await asyncio.to_thread(provider.verify_key, token)
            saved = await asyncio.to_thread(provider.save_key,
                                              _steamgriddb_config_dir(), token)
            return {"ok": bool(saved), "code": "" if saved else "save_failed",
                    "reason": "" if saved else "Unable to save key"}
        except provider.KeyVerificationError as error:
            code = error.code if error.code in explanations else "unknown"
            return {"ok": False, "code": code, "reason": explanations[code]}
        except (OSError, RuntimeError, ValueError):
            return {"ok": False, "code": "plugin_error",
                    "reason": "SteamGridDB verification failed inside plugin"}

    async def clear_steamgriddb_key(self):
        return await asyncio.to_thread(_load_steamgriddb().delete_key,
                                        _steamgriddb_config_dir())

    async def set_steamgriddb_enabled(self, enabled: bool):
        if type(enabled) is not bool:
            return False
        try:
            saved = _read_art_preferences()
            saved["steamgriddb_enabled"] = enabled
            _write_art_preferences(saved)
            return True
        except OSError:
            return False

    async def external_game_art(self, title: str):
        # Same title matching and cache, no invented Steam AppID.
        if not isinstance(title, str) or not 2 <= len(title.strip()) <= 180:
            return {"status": "invalid", "cover": None, "hero": None}
        if _read_art_preferences().get("steamgriddb_enabled", True) is not True:
            return {"status": "disabled", "cover": None, "hero": None}
        try:
            provider = _load_steamgriddb()
            key = provider.read_key(_steamgriddb_config_dir())
            if not key:
                return {"status": "unavailable", "cover": None, "hero": None}
            if self._steamgriddb_service is None:
                self._steamgriddb_service = provider.ArtworkService(_steamgriddb_cache_path())
            return await asyncio.to_thread(self._steamgriddb_service.lookup, title, key)
        except Exception:
            return {"status": "unavailable", "cover": None, "hero": None}

    async def steamgriddb_art(self, appid: int, title: str, non_steam: bool):
        """Only missing artwork for Steam games; read-only Steam library."""
        if type(appid) is not int or not (1 <= appid <= 0xffffffff) or \
                type(non_steam) is not bool or non_steam or \
                type(title) is not str or not (2 <= len(title.strip()) <= 180):
            return {"status": "invalid", "cover": None, "hero": None}
        if _read_art_preferences().get("steamgriddb_enabled", True) is not True:
            return {"status": "disabled", "cover": None, "hero": None}
        try:
            provider = _load_steamgriddb()
            key = provider.read_key(_steamgriddb_config_dir())
            if not key:
                return {"status": "needs_key", "cover": None, "hero": None}
            if self._steamgriddb_service is None:
                self._steamgriddb_service = provider.ArtworkService(_steamgriddb_cache_path())
            return await asyncio.to_thread(self._steamgriddb_service.lookup, title, key)
        except (OSError, RuntimeError, ValueError):
            return {"status": "error", "cover": None, "hero": None}

    def _epic_provider(self):
        if not hasattr(self, "_epic"):
            self._epic = bundled("epic")
        return self._epic

    def _epic_phone(self):
        if not hasattr(self, "_epic_pairing"):
            self._epic_pairing = bundled("gog_phone")
        return self._epic_pairing

    async def get_epic_account(self, account_id: str):
        return await asyncio.to_thread(self._epic_provider().status, account_id)

    async def connect_epic_account(self, account_id: str, code: str):
        return await asyncio.to_thread(self._epic_provider().connect, account_id, code)

    def _gog_installer(self):
        if not hasattr(self, "_gog_install"):
            self._gog_install = bundled("gog_install")
            self._gog_install._pacer = self._pacer
        return self._gog_install

    def _gog_launcher(self):
        if not hasattr(self, "_gog_launch"):
            self._gog_launch = bundled("gog_launch")
        return self._gog_launch

    async def game_compatibility(self, provider: str, account: str, product: str, mode: str):
        import subprocess, hashlib
        if provider not in ("epic","gog") or mode not in ("","bundled-on","bundled-off","auto","dx","off","wined3d","vcrun2022","d3dcompiler_47","xact","xinput"):
            return {"ok":False}
        inspect=self.inspect_epic_launch if provider=="epic" else self.inspect_gog_launch
        info=await inspect(account,product)
        if not info.get("ok") or not info.get("install_dir"): return {"ok":False}
        home,user=self._gog_installer()._home()
        key=hashlib.sha256(str(Path(info["install_dir"]).resolve()).encode()).hexdigest()
        folder=home/".local/share/morphui/compatibility"/key
        opts={"user":user.pw_uid,"group":user.pw_gid,"extra_groups":[]} if os.geteuid()==0 else {}
        code="""
import sys,json,tempfile,os
from pathlib import Path
folder=Path(sys.argv[1])
profile=folder/("bundled" if sys.argv[2].startswith("bundled-") else "profile")
status=folder/"status"
if sys.argv[2]:
    folder.mkdir(mode=0o700,parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w",dir=folder,delete=False) as out:out.write(sys.argv[2])
    os.replace(out.name,profile)
def read(p,alt):
    return p.read_text() if not p.is_symlink() and p.is_file() and p.stat().st_size<4096 else alt
print(json.dumps(dict(ok=True,mode=read(profile,"auto"),log=read(status,"")[-580:])))
"""
        proc=await asyncio.to_thread(subprocess.run,["/usr/bin/python3","-I","-c",code,str(folder),mode],
            **opts,capture_output=True,text=True,timeout=8)
        return json.loads(proc.stdout) if not proc.returncode else {"ok":False}

    def _recovered_launch(self, result, provider, account, product):
        if not result.get("ok") or not result.get("install_dir") or result.get("shortcut") or not re.fullmatch(r"[0-9]{1,10}",str(account)):
            return result
        try:
            path=settings_path().parent/("backup-recovery-"+account+".json")
            if path.is_symlink() or path.stat().st_size>2_000_000:return result
            row=json.loads(path.read_text()).get(provider+":"+product,{})
            relative=row.get("relative")
            if relative in [c.get("relative") for c in result.get("candidates",[])]:
                result["automatic"]=relative
                tool=row.get("tool")
                if isinstance(tool,str) and re.fullmatch(r"[A-Za-z0-9_.-]{1,100}",tool) and "proton" in tool.lower():
                    result["preferred_tool"]=tool
        except (OSError,ValueError,TypeError,AttributeError):pass
        return result

    async def inspect_gog_launch(self, account_id: str, product_id: str):
        result=await asyncio.to_thread(self._gog_launcher().inspect, self._gog_installer(), _load_gog(), account_id, product_id)
        return self._recovered_launch(result,"gog",account_id,product_id)

    async def get_gog_proton_tools(self):
        return await asyncio.to_thread(bundled("gog_proton").discover, self._gog_installer())

    async def register_gog_shortcut(self, account_id: str, product_id: str, install_dir: str, relative: str, app_id: int):
        return await asyncio.to_thread(self._gog_launcher().register, self._gog_installer(), _load_gog(), account_id, product_id, install_dir, relative, app_id)

    async def finalize_gog_shortcut(self, account_id: str, product_id: str, app_id: int, tool: str):
        return await asyncio.to_thread(self._gog_launcher().finalize, self._gog_installer(), _load_gog(), account_id, product_id, app_id, tool)

    def _epic_installer(self):
        if not hasattr(self, "_epic_install"):
            self._epic_install = bundled("epic_install")
            self._epic_install._pacer = self._pacer
        return self._epic_install

    async def inspect_epic_launch(self, account_id: str, product_id: str):
        result=await asyncio.to_thread(bundled("epic_launch").inspect, self._epic_provider(), self._gog_installer(), self._epic_installer(), account_id, product_id)
        return self._recovered_launch(result,"epic",account_id,product_id)

    async def register_epic_shortcut(self, account_id: str, product_id: str, install_dir: str, relative: str, app_id: int):
        return await asyncio.to_thread(bundled("epic_launch").save, self._epic_provider(), self._gog_installer(), self._epic_installer(), account_id, product_id, app_id, relative)

    async def finalize_epic_shortcut(self, account_id: str, product_id: str, app_id: int, tool: str):
        state=await self.inspect_epic_launch(account_id, product_id)
        if not state.get("shortcut"): return {"ok":False,"reason":"Epic shortcut not registered."}
        return await asyncio.to_thread(bundled("epic_launch").save, self._epic_provider(), self._gog_installer(), self._epic_installer(), account_id, product_id, app_id, state["shortcut"]["relative"], tool)

    async def remove_external_game(self, provider: str, account_id: str, product_id: str, displayed: str, token: str):
        storage = self._gog_installer()
        epic = provider == "epic"
        return await asyncio.to_thread(storage.uninstall_managed, storage,
            self._epic_installer() if epic else storage, bundled("epic_launch") if epic else self._gog_launcher(),
            self._epic_provider() if epic else _load_gog(), provider, account_id, product_id, displayed, token)

    async def preflight_epic_install(self, account_id: str, product_id: str):
        return await asyncio.to_thread(self._epic_installer().preflight, self._epic_provider(), self._gog_installer(), account_id, product_id)

    async def start_epic_install(self, account_id: str, product_id: str, location: str, mode: str = "new"):
        return await asyncio.to_thread(self._epic_installer().start, self._epic_provider(), self._gog_installer(), account_id, product_id, location, mode)

    async def get_epic_install_status(self, account_id: str, product_id: str):
        return self._epic_installer().snapshot(account_id, product_id)

    async def _job_disk(self,location):
        # The target is fixed during an install. Avoid spawning findmnt every second.
        import time
        if not location: return None
        cache=getattr(self,"_dm_disks",{})
        now=time.monotonic()
        if location not in cache or cache[location][0]<now:
            if len(cache)>=32: cache.clear()
            label=await asyncio.to_thread(_disk_label,location)
            cache[location]=(now+60,label)
            self._dm_disks=cache
        return cache[location][1]

    async def get_active_epic_downloads(self, account_id: str):
        rows=self._epic_installer().active_downloads(account_id)
        for row in rows:
            row["storage"]=await self._job_disk(row.pop("location",""))
        return rows

    async def pause_epic_install(self, account_id: str, product_id: str):
        return self._epic_installer().action(account_id, product_id, "pause")

    async def resume_epic_install(self, account_id: str, product_id: str):
        return self._epic_installer().action(account_id, product_id, "resume")

    async def cancel_epic_install(self, account_id: str, product_id: str):
        return self._epic_installer().action(account_id, product_id, "cancel")

    async def preflight_gog_install(self, account_id: str, product_id: str):
        return await asyncio.to_thread(self._gog_installer().preflight, _load_gog(), BASE, account_id, product_id)

    async def start_gog_install(self, account_id: str, product_id: str, location: str, mode: str = "new"):
        return await asyncio.to_thread(self._gog_installer().start, _load_gog(), BASE, account_id, product_id, location, mode)

    async def get_active_gog_downloads(self, account_id: str):
        rows=self._gog_installer().active_downloads(account_id)
        for row in rows:
            row["storage"]=await self._job_disk(row.pop("location",""))
        return rows

    async def get_gog_install_status(self, account_id: str, product_id: str):
        return self._gog_installer().snapshot(account_id, product_id)

    async def pause_gog_install(self, account_id: str, product_id: str):
        return self._gog_installer().pause(account_id, product_id)

    async def resume_gog_install(self, account_id: str, product_id: str):
        return self._gog_installer().resume(account_id, product_id)

    async def cancel_gog_install(self, account_id: str, product_id: str):
        return self._gog_installer().cancel(account_id, product_id)

    async def get_external_details(self, provider: str, account_id: str, product_id: str):
        return await asyncio.to_thread(bundled("external_details").lookup, provider, account_id, product_id, _load_gog(), self._gog_installer(), self._epic_provider(), bundled("gog_achievements"), bundled("store_metadata"))

    async def get_epic_library(self, account_id: str):
        return await asyncio.to_thread(self._epic_provider().library, account_id)

    async def sync_epic_library(self, account_id: str):
        return await asyncio.to_thread(self._epic_provider().sync, account_id)

    async def disconnect_epic_account(self, account_id: str):
        await asyncio.to_thread(self._epic_phone().cancel, account_id)
        return await asyncio.to_thread(self._epic_provider().disconnect, account_id)

    async def start_epic_phone_pairing(self, account_id: str):
        if not self._epic_provider().status(account_id).get("available"):
            return {"ok": False, "reason": "Legendary unavailable."}
        return await asyncio.to_thread(self._epic_phone().start, account_id, "epic")

    async def get_epic_phone_status(self, account_id: str):
        return await asyncio.to_thread(self._epic_phone().status, account_id)

    async def cancel_epic_phone_pairing(self, account_id: str):
        return await asyncio.to_thread(self._epic_phone().cancel, account_id)

    async def get_qr_diagnostics(self):
        try:
            return await asyncio.to_thread(self._phone_provider().qr_diagnostics)
        except Exception:
            return {"ok": False, "samples": [], "local": False}

    async def start_gog_phone_pairing(self, account_id: str):
        """Start a 15-minute LAN-only one-use GOG authorization handoff."""
        try:
            return await asyncio.to_thread(self._phone_provider().start, account_id)
        except Exception:
            return {"ok": False, "reason": "Could not start mobile GOG pairing."}

    async def get_gog_phone_status(self, account_id: str):
        """Return safe pairing status, never OAuth codes, passwords or tokens."""
        try:
            return await asyncio.to_thread(self._phone_provider().status, account_id)
        except Exception:
            return {"ok": False, "reason": "Mobile pairing service unavailable."}

    async def cancel_gog_phone_pairing(self, account_id: str):
        """Stop only this plugin's local temporary pairing listener."""
        try:
            return await asyncio.to_thread(self._phone_provider().cancel, account_id)
        except Exception:
            return {"ok": False, "reason": "Could not cancel mobile pairing."}

    async def get_gog_account(self, account_id: str = ""):
        """Return sanitized auth state only; never return GOG credentials."""
        return await asyncio.to_thread(_load_gog().status, account_id)

    async def get_gog_library(self, account_id: str = ""):
        """Owned GOG products read from Game Library's own local cache."""
        return await asyncio.to_thread(_load_gog().library, account_id)

    async def connect_gog_account(self, account_id: str, code_or_url: str):
        """Explicit user-approved code exchange; no password ever enters Decky."""
        if not hasattr(self, "_gog_lock"):
            self._gog_lock = asyncio.Lock()
        async with self._gog_lock:
            return await asyncio.to_thread(_load_gog().connect, account_id, code_or_url)

    async def sync_gog_library(self, account_id: str):
        """Refresh complete owned-library snapshot without touching Steam."""
        if not hasattr(self, "_gog_lock"):
            self._gog_lock = asyncio.Lock()
        async with self._gog_lock:
            return await asyncio.to_thread(_load_gog().sync, account_id)

    async def disconnect_gog_account(self, account_id: str):
        """Forget only Game Library's own GOG session and cached library."""
        if not hasattr(self, "_gog_lock"):
            self._gog_lock = asyncio.Lock()
        async with self._gog_lock:
            return await asyncio.to_thread(_load_gog().disconnect, account_id)

    async def get_system_status(self):
        return await asyncio.to_thread(system_status.get_system_status)

    async def hltb_cached_bulk(self, games):
        return await asyncio.to_thread(hltb_service.cached_bulk, games)

    async def recommendation_hltb_cached(self, games):
        return await asyncio.to_thread(hltb_service.cached_bulk, games, "main")

    async def get_recommendation_metadata(self, appid, title, provider="", account="", product=""):
        def lookup():
            module = bundled("store_metadata")
            primary = module.recommendation_metadata(appid, title)
            if provider not in ("gog", "epic") or not account or not product:
                return primary
            try:
                listing = _load_gog().library(account) if provider == "gog" else self._epic_provider().library(account)
            except Exception:
                return primary
            if not isinstance(listing, dict) or not listing.get("ok"):
                return primary
            for row in listing.get("games", []):
                if not isinstance(row, dict):
                    continue
                actual = str(row.get("id", "")) if provider == "gog" else str(row.get("app_name") or row.get("appName") or "")
                if actual == product:
                    return module.provider_recommendation_features(provider, product, row, primary)
            return primary
        try:
            return await asyncio.to_thread(lookup)
        except Exception:
            return {}

    async def get_hltb(self, appid, title):
        return await asyncio.to_thread(hltb_service.lookup, appid, title)

    async def get_proton(self, appid):
        return await asyncio.to_thread(proton_service.get, appid)

    async def get_store_metadata(self, appid):
        return await asyncio.to_thread(lookup_store, appid)

    async def get_settings(self):
        return read_settings()

    async def set_enabled(self, enabled):
        if type(enabled) is not bool:
            return False
        path = settings_path()
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".morphui-")
        try:
            with os.fdopen(fd, "w") as file:
                json.dump({"enabled": enabled}, file)
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        return True

    async def get_installed_version(self):
        return {"version": updates.installed_version(BASE / "package.json")}

    async def check_updates(self):
        try:
            return {"ok": True, **await asyncio.to_thread(updates.check_github_update, BASE / "package.json")}
        except Exception as exc:
            log.warning("Update check failed: %s", exc)
            return {"ok": False, "available": False, "latest": None, "error": str(exc)}

    async def validate_github_releases(self, raw):
        try:
            return {"ok": True, **updates.validate_github_feed(BASE / "package.json", raw)}
        except Exception as exc:
            return {"ok": False, "available": False, "latest": None, "error": str(exc)}

    async def _main(self):
        log.info("MorphUI started")

    async def _unload(self):
        if getattr(self,"_dm_task",None):
            self._dm_task.cancel()
            await asyncio.gather(self._dm_task,return_exceptions=True)
        if _phone is not None:
            await asyncio.to_thread(_phone.shutdown)
        if hasattr(self, "_epic_pairing"):
            await asyncio.to_thread(self._epic_pairing.shutdown)
        if hasattr(self, "_epic_install"):
            await asyncio.to_thread(self._epic_install.stop_all)
        if hasattr(self, "_gog_install"):
            await asyncio.to_thread(self._gog_install.stop_all)
        log.info("MorphUI unloaded")

"""Account-scoped Epic downloader. Legendary uses a private per-user config."""
import hashlib
import json
import os
import pathlib
import re
import signal
import subprocess
import threading
import time

_LOCK=threading.RLock()
_JOBS={}
_pacer=None
_STATES={}
_ACTIVE=("starting","downloading","paused")
_PROGRESS=re.compile(r"= Progress: ([0-9.]+)%.*ETA: (\d+):(\d+):(\d+)")
_RATE=re.compile(r"\+ Download\s*-\s*([0-9.]+) MiB/s \(raw\)")
_BYTES=re.compile(r"Downloaded: ([0-9.]+) MiB")

def _validate(epic,account,product):
    account=epic._account(account)
    if not isinstance(product,str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,128}",product):
        raise ValueError("Invalid Epic app ID.")
    if not any(x.get("app_name")==product for x in epic.library(account).get("games",[]) if isinstance(x,dict)):
        raise ValueError("Game is not in the connected Epic library.")
    return account,product

def _locations(storage):
    return [{**x,"path":str(pathlib.Path(x["path"]).parent/"Epic")} for x in storage._locations()]

def _folder_name(account,product):
    return hashlib.sha256((account+":"+product).encode()).hexdigest()[:24]

def _config(epic,storage,account):
    home,user=storage._home()
    home=home.resolve(strict=True)
    folder=home/".local/share/morphui/legendary"/account
    for part in (folder,folder.parent,folder.parent.parent,folder.parent.parent.parent,folder.parent.parent.parent.parent):
        if part.is_symlink(): raise ValueError("Unsafe Epic configuration path: "+part.name)
    storage._create_user_directories(folder,user)
    if os.geteuid()==0 and folder.stat().st_uid!=user.pw_uid:
        raise ValueError("Unexpected Epic configuration owner.")
    folder.chmod(0o700)
    dest=folder/"user.json"
    if dest.is_symlink(): raise ValueError("Unsafe Epic session path.")
    source=epic._folder(account)/"user.json"
    if not dest.exists() or source.stat().st_mtime>dest.stat().st_mtime:
        data=source.read_bytes()
        if len(data)>1000000: raise ValueError("Invalid Epic session.")
        tmp=folder/"user.json.morph.tmp"
        fd=os.open(tmp,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
        with os.fdopen(fd,"wb") as stream:
            stream.write(data)
            if os.geteuid()==0: os.fchown(stream.fileno(),user.pw_uid,user.pw_gid)
        os.replace(tmp,dest)
    env=dict(os.environ,HOME=str(home),LEGENDARY_CONFIG_PATH=str(folder),PYTHONUNBUFFERED="1",BROWSER="/bin/false")
    opts={"user":user.pw_uid,"group":user.pw_gid,"extra_groups":[]} if os.geteuid()==0 else {}
    return env,opts,user

def _existing(path):
    if path.is_symlink(): return "blocked"
    if not path.exists(): return "empty"
    if not path.is_dir(): return "blocked"
    return "resumable"

def preflight(epic,storage,account,product):
    try:
        account,product=_validate(epic,account,product)
        with _LOCK:
            if any(k[0]==account and v.get("status") in _ACTIVE for k,v in _STATES.items()):
                raise ValueError("Finish the active Epic download before preparing another.")
        env,opts,_=_config(epic,storage,account)
        binary=epic._binary()
        if not binary: raise ValueError("Legendary is unavailable.")
        proc=subprocess.run([binary,"info",product,"--json","--platform","Windows"],env=env,**opts,capture_output=True,text=True,timeout=100)
        if proc.returncode or len(proc.stdout)>3000000: raise ValueError("Epic Windows metadata unavailable.")
        data=json.loads(proc.stdout)
        size=data.get("manifest",{}).get("disk_size")
        total=data.get("manifest",{}).get("download_size")
        if type(size) is not int or size<=0: raise ValueError("Epic installation size unavailable.")
        folder=_folder_name(account,product)
        return {"ok":True,"size_bytes":size,"download_bytes":total,"locations":[{**x,"existing":_existing(pathlib.Path(x["path"])/folder)} for x in _locations(storage)]}
    except Exception as exc:
        return {"ok":False,"reason":str(exc) if isinstance(exc,ValueError) else "Epic preflight failed."}

def parse_progress(line,state):
    match=_PROGRESS.search(line)
    if match:
        p,h,m,s=match.groups()
        state.update(percent=min(99.9,max(0,float(p))),remaining_seconds=int(h)*3600+int(m)*60+int(s))
    match=_RATE.search(line)
    if match: state["speed_mib"]=float(match.group(1))
    match=_BYTES.search(line)
    if match: state["received_bytes"]=state["written_bytes"]=int(float(match.group(1))*1024**2)

def _registered_game(config, product, target):
    """Check the account's own record and the selected Windows payload."""
    try:
        db=pathlib.Path(config)/"installed.json"
        if db.is_symlink() or target.is_symlink() or not target.is_dir(): return False
        record=json.loads(db.read_text())[product]
        if any(record.get(k) for k in ("is_dlc","is_preloaded","needs_verification")): return False
        directory=pathlib.Path(record["install_path"])
        if not directory.is_absolute() or directory.is_symlink() or directory.resolve()!=target.resolve(): return False
        rel=pathlib.Path(record["executable"].replace("\\","/").lstrip("/"))
        if ".." in rel.parts or rel.suffix.lower()!=".exe": return False
        exe=target/rel
        return (not exe.is_symlink() and exe.is_file() and exe.stat().st_size>0
                and exe.resolve().is_relative_to(target.resolve()))
    except (OSError,ValueError,TypeError,KeyError,AttributeError,RuntimeError):
        return False

def _worker(key,binary,env,opts,target,state):
    proc=transfer=None
    try:
        transfer=_pacer("epic",key[0],env) if _pacer else None
        with _LOCK:
            if state.get("cancel_requested"): return
            proc=subprocess.Popen([binary,"install",key[1],"--yes","--platform","Windows","--skip-dlcs","--disable-sdl","--base-path",str(target.parent),"--game-folder",target.name],env=env,**opts,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,errors="replace",start_new_session=True)
            proc.pacer=transfer
            _JOBS[key]=proc
            state["status"]="downloading"
        for line in proc.stdout:
            with _LOCK: parse_progress(line,state)
        rc=proc.wait()
        verified=rc==0 and _registered_game(env["LEGENDARY_CONFIG_PATH"],key[1],target)
        with _LOCK:
            state["status"]="cancelled" if state.get("cancel_requested") else "downloaded" if verified else "error"
            if state["status"]=="downloaded":
                state.update(percent=100,finished_at=int(time.time()))
            elif state["status"]=="error": state.update(percent=None,reason="Missing Epic install record or game executable." if rc==0 else "Legendary download failed. Check account, storage and connection.")
    except Exception:
        with _LOCK: state.update(status="error",reason="Epic downloader could not run.")
    finally:
        with _LOCK: _JOBS.pop(key,None)
        if transfer: transfer.close()

def start(epic,storage,account,product,location,mode):
    try:
        account,product=_validate(epic,account,product)
        if mode not in ("new","resume"): raise ValueError("Use Continue existing download; fresh replacement is not supported yet.")
        plan=preflight(epic,storage,account,product)
        if not plan.get("ok"): return plan
        chosen=next((x for x in plan["locations"] if x["key"]==location),None)
        if not chosen or chosen["existing"]!=("empty" if mode=="new" else "resumable"): raise ValueError("Storage location changed.")
        if chosen["free_bytes"]<(plan["size_bytes"] if mode=="new" else 128*1024**2): raise ValueError("Not enough free storage.")
        env,opts,user=_config(epic,storage,account)
        root=pathlib.Path(chosen["path"])
        if root.is_symlink() or root.parent.is_symlink(): raise ValueError("Unsafe Epic storage path.")
        root=root.resolve()
        target=root/_folder_name(account,product)
        if target.is_symlink(): raise ValueError("Unsafe Epic game directory.")
        storage._create_user_directories(target,user)
        key=(account,product)
        with _LOCK:
            if any(k[0]==account and v.get("status") in _ACTIVE for k,v in _STATES.items()): raise ValueError("Epic download already active.")
            state={"location":str(target),"status":"starting","percent":0,"total_bytes":plan.get("download_bytes")}
            _STATES[key]=state
            threading.Thread(target=_worker,args=(key,epic._binary(),env,opts,target,state),daemon=True).start()
        return {"ok":True}
    except Exception as exc: return {"ok":False,"reason":str(exc) if isinstance(exc,ValueError) else "Epic installation failed."}

def snapshot(account,product):
    with _LOCK: return dict(_STATES.get((account,product),{"status":"idle"}))

def active_downloads(account):
    with _LOCK: return [{"id":p,**s,"speed_mib":s.get("measured_mib",s.get("speed_mib"))} for (a,p),s in _STATES.items() if a==account and s["status"] in _ACTIVE]

def action(account,product,action):
    with _LOCK:
        key=(account,product)
        state=_STATES.get(key)
        proc=_JOBS.get(key)
        if not state or state["status"] not in _ACTIVE: return {"ok":False,"reason":"No active Epic download."}
        if action=="cancel":
            state["cancel_requested"]=True
            state["status"]="cancelled"
        if not proc: return {"ok":action=="cancel"}
        try:
            if action=="cancel":
                os.killpg(proc.pid,signal.SIGCONT)
                os.killpg(proc.pid,signal.SIGTERM)
            elif action=="pause":
                os.killpg(proc.pid,signal.SIGSTOP)
                state.update(status="paused",speed_mib=None,remaining_seconds=None)
            elif action=="resume":
                os.killpg(proc.pid,signal.SIGCONT)
                state["status"]="downloading"
            return {"ok":True}
        except OSError: return {"ok":False,"reason":"Epic download process unavailable."}

def stop_all():
    with _LOCK: keys=list(_STATES)
    for a,p in keys: action(a,p,"cancel")

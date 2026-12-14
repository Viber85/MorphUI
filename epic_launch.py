"""Epic launch registry backed by Legendary's completed installed.json."""
import json
import os
import pathlib
import re
import shlex
import importlib.util

def _alternatives(root, default):
    spec=importlib.util.spec_from_file_location("morph_exe",pathlib.Path(__file__).with_name("gog_launch.py"))
    scanner=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(scanner)
    return [{"relative":default,"label":default,"recommended":True,"score":150}]+[
        c for c in scanner._files(root) if c["relative"]!=default and c["recommended"]]


def _state(epic,storage,installer,account,product):
    account,product=installer._validate(epic,account,product)
    home,user=storage._home()
    config=home.resolve()/".local/share/morphui/legendary"/account
    data=epic._read(config/"installed.json") or {}
    row=data.get(product,{}) if isinstance(data,dict) else {}
    if not row or row.get("needs_verification") or row.get("is_dlc") or row.get("is_preloaded"):
        return {"ok":True,"status":"not-installed","candidates":[]}
    root=pathlib.Path(row.get("install_path",""))
    expected=[(pathlib.Path(x["path"])/installer._folder_name(account,product)).resolve() for x in installer._locations(storage)]
    if not root.is_absolute() or root.is_symlink() or root.resolve() not in expected or not root.is_dir():
        return {"ok":True,"status":"not-installed","candidates":[]}
    relative=str(row.get("executable","")).replace("\\","/").lstrip("/")
    exe=root/relative
    if not relative or not exe.is_file() or not exe.resolve().is_relative_to(root.resolve()) or exe.suffix.lower()!=".exe":
        return {"ok":False,"reason":"Legendary did not provide a valid Windows executable.","candidates":[]}
    candidates=_alternatives(root,relative)
    marker=config/("morph-shortcut-"+product+".json")
    old=epic._read(marker) if not marker.is_symlink() else None
    if not isinstance(old,dict) or old.get("relative") not in [c["relative"] for c in candidates] or old.get("install_dir")!=str(root) or type(old.get("app_id")) is not int or not 0x80000000<=old["app_id"]<=0xffffffff: old=None
    shortcut=None if not old else {"app_id":old["app_id"],"relative":old["relative"],"tool":old.get("tool"),"ready":bool(old.get("tool"))}
    binary=epic._binary()
    if not binary: raise ValueError("Legendary unavailable.")
    wrapper=pathlib.Path(__file__).parent/"epic_run.py"
    options=" ".join(shlex.quote(str(x)) for x in ("/usr/bin/python3",wrapper,binary,config,product))+" %command%"
    return {"ok":True,"status":"ready" if shortcut and shortcut["ready"] else "registered" if shortcut else "downloaded","install_dir":str(root),"candidates":candidates,"automatic":relative,"shortcut":shortcut,"launch_options":options}

def inspect(epic,storage,installer,account,product):
    try: return _state(epic,storage,installer,account,product)
    except Exception: return {"ok":False,"reason":"Could not inspect Epic installation.","candidates":[]}

def save(epic,storage,installer,account,product,app_id,relative,tool=None):
    try:
        state=_state(epic,storage,installer,account,product)
        if not state.get("ok") or not state.get("candidates") or relative not in [c["relative"] for c in state["candidates"]] or type(app_id) is not int or not 0x80000000<=app_id<=0xffffffff: raise ValueError()
        old=state.get("shortcut")
        if old and old["app_id"]!=app_id: raise ValueError()
        if old and tool is None: tool=old.get("tool")
        if tool is not None and (not isinstance(tool,str) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,100}",tool) or "proton" not in tool.lower()): raise ValueError()
        home,user=storage._home()
        config=home.resolve()/".local/share/morphui/legendary"/account
        # Run the write as the Steam user, never follow a user-controlled file as root.
        import subprocess
        payload=json.dumps({"app_id":app_id,"relative":relative,"install_dir":state["install_dir"],"tool":tool})
        opts={"user":user.pw_uid,"group":user.pw_gid,"extra_groups":[]} if os.geteuid()==0 else {}
        code="import os,sys,tempfile; p=sys.argv[1]; fd,t=tempfile.mkstemp(dir=os.path.dirname(p)); f=os.fdopen(fd,'w'); f.write(sys.stdin.read()); f.close(); os.replace(t,p)"
        subprocess.run(["/usr/bin/python3","-c",code,str(config/("morph-shortcut-"+product+".json"))],input=payload,text=True,check=True,timeout=10,**opts)
        return {"ok":True}
    except Exception: return {"ok":False,"reason":"Epic shortcut registration failed."}

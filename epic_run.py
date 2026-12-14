"""Steam launch-options wrapper: obtain fresh Epic launch parameters, then exec Steam's Proton command."""
import json
import os
import pathlib
import subprocess
import sys


import hashlib
import fcntl
import re
import time
from pathlib import Path

# Only bundled redistributables. Never execute arbitrary manifest arguments.
def package(path):
    name=path.name.lower()
    if name=="dxsetup.exe": return "DirectX",["/silent"]
    if name=="oalinst.exe": return "OpenAL",["/s"]
    if re.fullmatch(r"ue(?:4|5)?prereqsetup_(x64|x86)\.exe",name):
        return "Unreal",["/install","/quiet","/norestart"]
    if re.fullmatch(r"vc[._]?redist[._-](?:x86|x64)\.exe",name):
        if "2005" in path.parts or "2008" in path.parts: return None
        return "Visual C++",["/quiet","/norestart"]
    return None

def discover(root, declared=""):
    folders={"_commonredist","redist","_redist","__redist","redistributables",
             "directx","vcredist","support","_support","prereqs","prerequisites","openal"}
    candidates=[]
    if isinstance(declared,str) and declared:
        rel=Path(declared.replace("\\","/").lstrip("/"))
        if ".." not in rel.parts: candidates.append(root/rel)
    engine=root/"Engine/Extras/Redist"
    if engine.is_dir() and engine.resolve()==engine:
        folders.add("engine")
    seen=set()
    for base,dirs,files in os.walk(root,followlinks=False):
        here=Path(base)
        parts=here.relative_to(root).parts
        if not parts:
            dirs[:]=[d for d in dirs if d.lower() in folders]
        elif parts[0].lower()=="engine" and len(parts)<3:
            dirs[:]=[d for d in dirs if d.lower()==("extras" if len(parts)==1 else "redist")]
        if len(parts)>=5: dirs.clear()
        for name in sorted(files):
            if package(here/name): candidates.append(here/name)
    for exe in candidates:
        spec=package(exe)
        if not spec or exe in seen or not exe.is_file() or exe.resolve()!=exe: continue
        if not exe.is_relative_to(root): continue
        with exe.open("rb") as stream:
            if stream.read(2)!=b"MZ": continue
        seen.add(exe)
        yield exe,spec

def prepare(root, exe, command, declared=""):
    compat=os.environ.get("STEAM_COMPAT_DATA_PATH","")
    if os.geteuid()==0 or not Path(compat).is_absolute(): return
    # Retain Steam's container, environment, prefix and Proton. Strip game arguments.
    index=next((i for i,arg in enumerate(command) if i>=2 and
                command[i-1] in ("run","waitforexitandrun") and
                Path(command[i-2]).name=="proton" and os.path.realpath(arg)==str(exe)),None)
    if index is None: return
    packages=list(discover(root,declared))
    if not packages: return
    directory=Path(compat)/"morphui-runtime"
    directory.mkdir(mode=0o700,parents=True,exist_ok=True)
    if directory.is_symlink(): return
    with (directory/"lock").open("a") as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        for installer,(label,flags) in packages:
            try:
                if installer==exe or installer.resolve()!=installer: continue
                stat=installer.stat()
                key=repr((str(installer),stat.st_size,stat.st_mtime_ns,stat.st_ino))
                stamp=directory/(hashlib.sha256(key.encode()).hexdigest()+".json")
                prefix=Path(compat)/"pfx/drive_c/windows"
                if stamp.is_file() and not stamp.is_symlink():
                    record=json.loads(stamp.read_text())
                    if prefix.is_dir() and record.get("prefix")==prefix.stat().st_ino and record.get("ok"): continue
                    if not record.get("ok") and time.time()-record.get("time",0)<600: continue
                rc=subprocess.run(command[:index]+[str(installer),*flags],
                                  cwd=installer.parent,timeout=300,check=False).returncode
                success=rc in (0,3010,194) and prefix.is_dir()
                record=dict(component=label,code=rc,ok=success,time=time.time(),
                            prefix=prefix.stat().st_ino if prefix.is_dir() else None)
                import tempfile
                with tempfile.NamedTemporaryFile(mode="w",dir=directory,delete=False) as tmp:
                    json.dump(record,tmp)
                os.replace(tmp.name,stamp)
                if not success: print("MorphUI: setup failed:",label,rc,file=sys.stderr)
            except (OSError,ValueError,subprocess.TimeoutExpired) as error:
                print("MorphUI: setup failed:",label,type(error).__name__,file=sys.stderr)

def before_launch(root,exe,command,declared=""):
    try:
        prepare(root,exe,command,declared)
    except Exception as error:
        print("MorphUI: prerequisite check failed:",type(error).__name__,file=sys.stderr)

def gog_main():
    root=Path(sys.argv[2]).resolve(strict=True)
    command=sys.argv[3:]
    for arg in command:
        if arg.lower().endswith(".exe"):
            exe=Path(arg).resolve()
            if exe.is_relative_to(root) and exe.is_file():
                before_launch(root,exe,command)
                break
    os.execvpe(command[0],command,os.environ)

def epic_prepare(config,product,command):
    try:
        record=json.loads((Path(config)/"installed.json").read_text())[product]
        root=Path(record["install_path"]).resolve(strict=True)
        if not root.is_dir() or root==Path.home() or root==Path("/"): return
        declared=(record.get("prereq_info") or {}).get("path","")
        for arg in command:
            if arg.lower().endswith(".exe"):
                exe=Path(arg).resolve()
                if exe.is_relative_to(root) and exe.is_file():
                    before_launch(root,exe,command,declared)
                    break
    except Exception as error:
        print("MorphUI: Epic prerequisites unavailable:",type(error).__name__,file=sys.stderr)

def main():
    if len(sys.argv)>=4 and sys.argv[1]=="--gog": return gog_main()
    if len(sys.argv)<5: return 1
    binary,config,product=sys.argv[1:4]
    command=sys.argv[4:]
    epic_prepare(config,product,command)
    env=dict(os.environ,LEGENDARY_CONFIG_PATH=config,PYTHONUNBUFFERED="1",BROWSER="/bin/false")
    try:
        result=subprocess.run([binary,"launch",product,"--json","--no-wine","--skip-version-check"],env=env,capture_output=True,text=True,timeout=90,check=True)
        data=json.loads(result.stdout)
        root=pathlib.Path(data["game_directory"]).resolve(strict=True)
        default=root/data["game_executable"]
        exe=default
        marker=pathlib.Path(config)/("morph-shortcut-"+product+".json")
        if marker.is_file() and not marker.is_symlink():
            record=json.loads(marker.read_text())
            if pathlib.Path(record["install_dir"]).resolve()==root:
                exe=root/record["relative"]
        if exe.is_symlink() or exe.suffix.lower()!=".exe" or not exe.resolve(strict=True).is_relative_to(root):
            raise ValueError("Invalid Epic executable")
        if not exe.is_file() or not any(os.path.realpath(arg)==os.path.realpath(exe) for arg in command):
            raise ValueError("Steam executable mismatch")
        args=[]
        for key in ("game_parameters","user_parameters","egl_parameters"):
            value=data.get(key,[])
            if not isinstance(value,list) or not all(isinstance(x,str) for x in value): raise ValueError()
            args.extend(value)
        # Keep Steam's runtime and prefix; never print authentication parameters.
        os.chdir(data["working_directory"] if exe==default else exe.parent)
        os.execvpe(command[0],command+args,os.environ)
    except Exception:
        print("MorphUI: Epic authentication or launch preparation failed.",file=sys.stderr)
        return 1
if __name__=="__main__": sys.exit(main())

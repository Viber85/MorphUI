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


import tempfile
import urllib.request

DX_URL="https://download.microsoft.com/download/8/4/A/84A35BF1-DAFE-4AE8-82AF-AD2AE20B6B14/directx_Jun2010_redist.exe"
DX_HASH="053f76dcbb28802e23341b6a787e3b0791c0fa5c8d4d011b1044172dbf89c73b"

def state_folder(root):
    key=hashlib.sha256(str(root.resolve()).encode()).hexdigest()
    return Path.home()/".local/share/morphui/compatibility"/key

def report(message):
    # Only caller-defined stages, numbers and allowlisted diagnostics. Never argv.
    try:
        if not _report: return
        _report.mkdir(mode=0o700,parents=True,exist_ok=True)
        dst=_report/"status"
        old=dst.read_text()[-1500:] if dst.is_file() and not dst.is_symlink() and dst.stat().st_size<4096 else ""
        with tempfile.NamedTemporaryFile(mode="w",dir=_report,delete=False) as out:
            out.write(old+message+"\n")
        os.replace(out.name,dst)
    except (OSError,ValueError): pass

_report=None

def download_dx(cache):
    cache.mkdir(parents=True,exist_ok=True)
    dst=cache/"directx_Jun2010_redist.exe"
    def valid(p):
        if p.is_symlink() or not p.is_file(): return False
        digest=hashlib.sha256()
        with p.open("rb") as stream:
            for block in iter(lambda:stream.read(1024*1024),b""): digest.update(block)
        return digest.hexdigest()==DX_HASH
    if valid(dst): return dst
    report("Downloading Microsoft DirectX June 2010")
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        part=Path(tmp)/"dx.exe"
        with urllib.request.urlopen(DX_URL,timeout=20) as response,part.open("wb") as stream:
            deadline=time.monotonic()+180
            while True:
                block=response.read(1024*512)
                if not block: break
                stream.write(block)
                if stream.tell()>110000000 or time.monotonic()>deadline: raise TimeoutError()
        if not valid(part): raise ValueError("Invalid DirectX checksum")
        os.replace(part,dst)
    return dst

def directx(prefix,base,folder):
    cache=Path.home()/".cache/morphui/redistributables"
    stamp=folder/"dx-june2010"
    windows=prefix/"drive_c/windows"
    def present():
        return any(all((windows/arch/(lib+".dll")).is_file() for lib in ("d3dx9_43","d3dcompiler_43"))
                   for arch in ("syswow64","system32"))
    if not (stamp.is_file() and not stamp.is_symlink() and present() and stamp.read_text()==str(windows.stat().st_ino)):
        archive=download_dx(cache)
        with tempfile.TemporaryDirectory(dir=cache) as temp:
            path=Path(temp)
            target="Z:"+str(path).replace("/","\\")
            run=lambda args:subprocess.run(base+args,cwd=path,timeout=240,check=False).returncode
            rc=run([str(archive),"/Q","/T:"+target])
            installer=next((x for x in path.iterdir() if x.name.lower()=="dxsetup.exe" and not x.is_symlink()),None)
            if rc or not installer:
                report("DirectX extraction failed: "+str(rc));return
            rc=run([str(installer),"/silent"])
            if rc or not present():
                report("DirectX setup incomplete: "+str(rc));return
            with tempfile.NamedTemporaryFile(mode="w",dir=folder,delete=False) as out:
                out.write(str(windows.stat().st_ino))
            os.replace(out.name,stamp)
    report("DirectX June 2010 installed")
    previous=os.environ.get("WINEDLLOVERRIDES","")
    override=",".join(["d3dx9_"+str(n) for n in range(24,44)]+["d3dcompiler_43","xinput1_3","xactengine3_7"])+"=n,b"
    os.environ["WINEDLLOVERRIDES"]=override+(";"+previous if previous else "")

def extra(root,exe,command,product):
    global _report
    if os.geteuid()==0:return
    settings=state_folder(root)
    config=settings/"profile"
    mode=config.read_text().strip() if config.is_file() else "auto"
    match=product.lower()=="quail" or exe.stem.lower()=="20xx"
    if mode=="off" or (mode=="auto" and not match):return
    if mode=="auto" and (settings/"bundled").is_file() and (settings/"bundled").read_text().strip()=="bundled-off":return
    _report=settings
    report(time.strftime("%Y-%m-%d %H:%M")+" · "+("20XX" if match else "Compatibility"))
    compat=Path(os.environ.get("STEAM_COMPAT_DATA_PATH",""))
    idx=next((i for i,a in enumerate(command) if i>=2 and Path(command[i-2]).name=="proton"
              and command[i-1] in ("waitforexitandrun","run") and os.path.realpath(a)==str(exe)),None)
    if idx is None or not compat.is_absolute():
        report("Steam Proton context unavailable");return
    folder=compat/"morphui-runtime"
    folder.mkdir(parents=True,exist_ok=True)
    if folder.is_symlink():return
    with (folder/"lock").open("a") as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        if mode in ("d3dcompiler_47","vcrun2022","xact","xinput"):
            import shutil
            tools=Path(command[idx-2]).parent/"files/bin"
            wt=next((str(p) for p in (tools/"winetricks",Path("/usr/bin/winetricks")) if p.is_file()),None)
            if not wt or not (tools/"wine").is_file() or not (compat/"pfx/system.reg").is_file():
                report("Requires Winetricks, Proton Wine and an initialized prefix");return
            env=dict(os.environ,WINEPREFIX=str(compat/"pfx"),WINE=str(tools/"wine"),
                     WINESERVER=str(tools/"wineserver"),PATH=str(tools)+":"+os.environ.get("PATH",""))
            if not shutil.which("cabextract",path=env["PATH"]):
                report("cabextract unavailable");return
            installed=compat/"pfx/winetricks.log"
            if installed.is_file() and mode in installed.read_text().splitlines():
                report(mode+" installed");return
            rc=subprocess.run(["/bin/bash",wt,"-q",mode],env=env,timeout=420).returncode
            report(mode+" Winetricks exit: "+str(rc))
        elif mode=="wined3d":
            os.environ["PROTON_USE_WINED3D"]="1"
            report("WineD3D diagnostic mode")
        else:
            directx(compat/"pfx",command[:idx],folder)

def run_game(argv):
    if not _report: return os.execvpe(argv[0],argv,os.environ)
    report("Starting game")
    # DXVK logs are temporary. Keep only fixed diagnostic codes.
    with tempfile.TemporaryDirectory(dir=_report) as tmp:
        env=dict(os.environ,DXVK_LOG_PATH=tmp,DXVK_LOG_LEVEL="info")
        rc=subprocess.run(argv,env=env).returncode
        found=set()
        for log in Path(tmp).glob("*.log"):
            if log.is_symlink() or not log.is_file(): continue
            with log.open("rb") as stream:
                data=stream.read(2000000).lower()
            for keyword in ("d3d9","createdevice","vk_error","failed to create","shader compilation failed","invalid call","no adapters"):
                if keyword.encode() in data:found.add(keyword)
        report("DXVK markers: "+(", ".join(sorted(found)) or "none"))
        report("Exit code: "+str(rc))
        return rc

def before_launch(root,exe,command,declared="",product=""):
    try:
        flag=state_folder(root)/"bundled"
        if not flag.is_file() or flag.read_text().strip()!="bundled-off":
            prepare(root,exe,command,declared)
    except Exception as error:
        print("MorphUI: prerequisite check failed:",type(error).__name__,file=sys.stderr)

    try:
        extra(root,exe,command,product)
    except Exception as error:
        report("Component setup failed: "+type(error).__name__)

def gog_main():
    root=Path(sys.argv[2]).resolve(strict=True)
    command=sys.argv[3:]
    for arg in command:
        if arg.lower().endswith(".exe"):
            exe=Path(arg).resolve()
            if exe.is_relative_to(root) and exe.is_file():
                before_launch(root,exe,command)
                break
    return run_game(command)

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
                    before_launch(root,exe,command,declared,product)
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
        report("Working directory: "+("game root" if Path.cwd()==root else "EXE folder" if Path.cwd()==exe.parent else "other"))
        return run_game(command+args)
    except Exception:
        report("Epic authentication or launch preparation failed")
        print("MorphUI: Epic authentication or launch preparation failed.",file=sys.stderr)
        return 1
if __name__=="__main__": sys.exit(main())

"""Steam launch-options wrapper: obtain fresh Epic launch parameters, then exec Steam's Proton command."""
import json
import os
import pathlib
import subprocess
import sys

def main():
    if len(sys.argv)<5: return 1
    binary,config,product=sys.argv[1:4]
    command=sys.argv[4:]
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

import json, os, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
import epic_run as runtime

class Prerequisites(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base=Path(temp.name).resolve()
        self.root=self.base/"Game"
        self.root.mkdir()
        self.exe=self.root/"Game.exe"
        self.exe.write_bytes(b"MZGame")
        self.command=["runtime","--","/tools/proton","waitforexitandrun",str(self.exe),"--game-only"]
        self.compat=self.base/"compat"
        (self.compat/"pfx/drive_c/windows").mkdir(parents=True)
        for mock in (patch.dict(os.environ,STEAM_COMPAT_DATA_PATH=str(self.compat)),patch.object(os,"geteuid",return_value=1000)):
            mock.start()
            self.addCleanup(mock.stop)
    def create(self,name):
        p=self.root/name
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_bytes(b"MZ"+name.encode())
        return p
    def test_bundled_preference(self):
        with patch.object(runtime,"state_folder",return_value=self.base),patch.object(runtime,"prepare") as prep:
            (self.base/"bundled").write_text("bundled-off")
            runtime.before_launch(self.root,self.exe,self.command)
            prep.assert_not_called()
            (self.base/"bundled").write_text("bundled-on")
            runtime.before_launch(self.root,self.exe,self.command)
            prep.assert_called_once_with(self.root,self.exe,self.command,"")

    def test_recognized_only(self):
        for path in ["_CommonRedist/vcredist/2019/VC_redist.x64.exe","Engine/Extras/Redist/en-us/UEPrereqSetup_x64.exe","__redist/DXSETUP.exe","Support/oalinst.exe","Support/setup.exe","Tools/oalinst.exe"]:
            self.create(path)
        (self.root/"redist").symlink_to(self.root/"Tools")
        self.assertEqual(sorted(s[0] for _,s in runtime.discover(self.root,"../evil.exe")),["DirectX","OpenAL","Unreal","Visual C++"])
    @patch("epic_run.subprocess.run")
    def test_once_and_updated_package(self,run):
        run.return_value.returncode=0
        p=self.create("Extras/vcredist_x86.exe")
        (self.base/"installed.json").write_text(json.dumps({"abc":{"install_path":str(self.root),"prereq_info":{"path":"Extras\\vcredist_x86.exe","args":"--never-forward"}}}))
        for _ in range(2):runtime.epic_prepare(self.base,"abc",self.command)
        run.assert_called_once()
        self.assertEqual(run.call_args.args[0],self.command[:4]+[str(p),"/quiet","/norestart"])
        p.write_bytes(b"MZupdated")
        runtime.epic_prepare(self.base,"abc",self.command)
        self.assertEqual(run.call_count,2)
    @patch("epic_run.subprocess.run")
    def test_failure_not_marked_success(self,run):
        self.create("Redist/dxsetup.exe")
        run.return_value.returncode=1
        runtime.prepare(self.root,self.exe,self.command)
        record=next((self.compat/"morphui-runtime").glob("*.json"))
        self.assertFalse(json.loads(record.read_text())["ok"])
    @patch("epic_run.subprocess.run")
    def test_skip_wrong_context(self,run):
        self.create("Redist/dxsetup.exe")
        runtime.prepare(self.root,self.exe,["wine",str(self.exe)])
        with patch.dict(os.environ,STEAM_COMPAT_DATA_PATH=""):
            runtime.prepare(self.root,self.exe,self.command)
        run.assert_not_called()

    def test_quail_profile(self):
        with patch.object(runtime,"_report",None), patch.object(runtime,"state_folder",return_value=self.base/"logs"), patch.object(runtime,"directx") as dx:
            runtime.extra(self.root,self.exe,self.command,"other")
            dx.assert_not_called()
            runtime.extra(self.root,self.exe,self.command,"Quail")
            dx.assert_called_once()
            (self.base/"logs/profile").write_text("off")
            runtime.extra(self.root,self.exe,self.command,"Quail")
            dx.assert_called_once()

    def test_dx_setup_reuse(self):
        cache=self.base/"cache"
        cache.mkdir()
        def execute(args,**kw):
            if "/Q" in args:
                (kw["cwd"]/"DXSETUP.exe").write_bytes(b"MZinstaller")
            else:
                target=self.compat/"pfx/drive_c/windows/system32"
                target.mkdir()
                for name in ("d3dx9_43","d3dcompiler_43"):
                    (target/(name+".dll")).write_bytes(b"test")
            return subprocess.CompletedProcess(args,0)
        import subprocess
        with patch.object(runtime,"download_dx",return_value=cache/"dx.exe"), patch.object(Path,"home",return_value=self.base), patch.object(runtime.subprocess,"run",side_effect=execute) as run:
            (self.base/".cache/morphui/redistributables").mkdir(parents=True)
            for _ in range(2): runtime.directx(self.compat/"pfx",self.command[:4],cache)
            self.assertEqual(run.call_count,2)
            self.assertIn("d3dcompiler_43",os.environ["WINEDLLOVERRIDES"])

    def test_download_hash_failure(self):
        import io
        with patch.object(runtime.urllib.request,"urlopen",return_value=io.BytesIO(b"bad")):
            with self.assertRaises(ValueError): runtime.download_dx(self.base)
        self.assertFalse((self.base/"directx_Jun2010_redist.exe").exists())

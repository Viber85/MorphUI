import os
import json
import shutil
import tempfile
import unittest
import zipfile
import io
from pathlib import Path
from unittest.mock import patch
from types import SimpleNamespace
import backup_manager as b
from main import Plugin,_activity_db,_validate_activity,_validate_completed
import library_tabs
import epic_install

A="123"
SESSION={"id":"run1","source":"steam","appId":42,"key":"steam:42","title":"Game","start":1000,"end":2000,"spans":[[1000,2000]]}
COMPLETE={"key":"steam:42","source":"steam","gameId":42,"title":"Test","completed":"2024-01-30"}
class BackupTest(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name)
        self.settings=self.root/"settings";self.settings.mkdir()
        self.runtime=self.root/"runtime";self.runtime.mkdir()
        self.home=self.root/"home";self.home.mkdir()
        self.mount=self.root/"card";self.mount.mkdir()
        self.gogpath=self.mount/"MorphUI"/"GOG";self.gogpath.mkdir(parents=True)
        self.owner=SimpleNamespace(pw_uid=os.getuid(),pw_gid=os.getgid())
        self.env=patch.dict(os.environ,{"DECKY_PLUGIN_SETTINGS_DIR":str(self.settings)});self.env.start()
        self.validator={"tabs":library_tabs.validate,"completed":_validate_completed,"layout":Plugin._appearance_layout_id,"session":_validate_activity,"activity_db":_activity_db,"epic_folder":epic_install._folder_name}
        with patch("os.path.ismount",return_value=True):
            self.manager=b.Manager(self.settings,self.runtime,self.home,self.owner,[{"key":"sd:card","path":str(self.gogpath)}],"0.2.58",self.validator)
    def tearDown(self):
        self.env.stop();self.temp.cleanup()
    def write(self,path,obj):
        path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(obj))
    def create(self,categories=None,local=None):
        return self.manager.create("sd:card",A,categories or list(b.CATEGORIES),local or {})
    def preview(self,created):return self.manager.inspect("sd:card",created["name"],A)
    def restore(self,created,categories=None,local=None):
        p=self.preview(created)
        return self.manager.restore("sd:card",created["name"],A,p["sha256"],categories or p["manifest"]["categories"],local or {},[])
    def test_roundtrip_full_and_restore_safety(self):
        self.write(self.settings/"settings.json",{"enabled":True})
        self.write(self.settings/"home-layout.json",{"layout":"ribbon"})
        self.write(self.settings/"appearance.json",{"accent":"#ffaa11","layoutGeometry":{"ribbon":{"cardSkew":-4,"cardGapX":123}}})
        self.write(self.settings/"saved-colors.json",["#ffaa11"])
        self.write(self.settings/"tabs-123.json",library_tabs.defaults())
        self.write(self.settings/"completed-123.json",[COMPLETE])
        self.write(self.settings/"artwork.json",{"steamgriddb_enabled":True})
        self.write(self.runtime/"hltb.json",{"entries":{}})
        self.write(self.runtime/"proton.json",{"42":{"time":1,"value":"gold"}})
        self.write(self.settings/"steamgriddb.key","DO NOT EXPORT")
        self.write(self.settings/"epic_accounts"/A/"user.json",{"refresh_token":"PRIVATE"})
        self.write(self.settings/"completed-456.json",[COMPLETE])
        # Native custom grid artwork under this Steam account only.
        art=self.home/".local/share/Steam/userdata/123/config/grid/42p.png"
        art.parent.mkdir(parents=True);art.write_bytes(b"\x89PNG\r\n\x1a\nfixture")
        other=self.home/".local/share/Steam/userdata/456/config/grid/1.png";other.parent.mkdir(parents=True);other.write_bytes(b"\x89PNG\r\n\x1a\nPRIVATE")
        with _activity_db(A) as db:db.execute("INSERT INTO sessions VALUES(?,?,?,?)",(SESSION["id"],1000,2000,json.dumps(SESSION)))
        data={"morph.downloads.123":"{\"limit\":2}","morph.play.123.gog.1":"1000","morphui.recommendation.hidden.123":"[\"game\"]","morph.library.sort.123":"{\"Installed\":\"recent\"}"}
        z=self.create(local=data);p=self.preview(z)
        self.assertEqual(p["manifest"]["categories"],list(b.CATEGORIES));self.assertEqual(p["sessions"],1)
        with zipfile.ZipFile(z["path"]) as archive:
            raw=archive.read("data.json")
            self.assertNotIn(b"DO NOT EXPORT",raw);self.assertNotIn(b"PRIVATE",raw);self.assertNotIn(b"completed-456",raw)
        # Reinstall: keep removable archive and existing Steam account.
        shutil.rmtree(self.settings);self.settings.mkdir()
        shutil.rmtree(self.runtime);self.runtime.mkdir();art.unlink()
        self.write(self.settings/"appearance.json",{"accent":"#000000"})
        result=self.restore(z)
        self.assertTrue(Path(result["safety"]).is_file())
        self.assertEqual(json.loads((self.settings/"appearance.json").read_text())["accent"],"#ffaa11")
        self.assertEqual(json.loads((self.settings/"completed-123.json").read_text()),[COMPLETE])
        self.assertEqual(result["local"],data)
        self.assertTrue(art.is_file())
        with _activity_db(A) as db:self.assertEqual(db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0],1)
        with zipfile.ZipFile(result["safety"]) as za:self.assertEqual(json.loads(za.read("data.json"))["files"]["appearance.json"]["accent"],"#000000")
    def test_subset_does_not_change_other_files(self):
        self.write(self.settings/"appearance.json",{"accent":"#123456"})
        self.write(self.settings/"completed-123.json",[COMPLETE])
        z=self.create(["appearance","completed"])
        self.write(self.settings/"appearance.json",{"accent":"#654321"})
        self.write(self.settings/"completed-123.json",[])
        self.restore(z,["appearance"])
        self.assertEqual(json.loads((self.settings/"completed-123.json").read_text()),[])
        self.assertEqual(json.loads((self.settings/"appearance.json").read_text())["accent"],"#123456")
    def test_wrong_account_and_foreign_storage(self):
        z=self.create(["downloads"])
        with self.assertRaises(ValueError):self.manager.inspect("sd:card",z["name"],"456")
        for key in ("morph.downloads.456","gog.token","morph.shortcut.123.99"):
            with self.assertRaises(ValueError):self.create(["downloads"],{key:"secret"})
    def test_incomplete_or_tampered_archives_never_restore(self):
        z=self.create(["appearance"])
        original=Path(z["path"]).read_bytes()
        with zipfile.ZipFile(io.BytesIO(original)) as f:manifest=f.read("manifest.json");data=f.read("data.json")
        with zipfile.ZipFile(z["path"],"w") as f:f.writestr("manifest.json",manifest);f.writestr("data.json",data+b"x")
        with self.assertRaises(ValueError):self.preview(z)
        with zipfile.ZipFile(z["path"],"w") as f:f.writestr("manifest.json",manifest);f.writestr("../settings.json",data)
        with self.assertRaises(ValueError):self.preview(z)
        self.assertFalse((self.settings/"settings.json").exists())
    def test_symlink_directory_and_file_rejected(self):
        folder=self.mount/"MorphUI"/"Backups";folder.symlink_to(self.settings,target_is_directory=True)
        with self.assertRaises(OSError):self.create(["appearance"])
        folder.unlink()
        z=self.create(["appearance"])
        path=Path(z["path"]);path.unlink();path.symlink_to(self.settings/"settings.json")
        with self.assertRaises(OSError):self.preview(z)
        self.assertEqual(self.manager.list("sd:card",A),[])
    def test_gog_and_epic_existing_install_recovery(self):
        gog=self.gogpath/"Game";gog.mkdir()
        (gog/"Game.exe").write_bytes(b"exe")
        hashed=b.digest(A.encode())[:24]
        self.write(gog/".morphui-gog-install.json",{"store":"gog","account":hashed,"product":"5","completed":True})
        gogfile=b.digest(str(gog.resolve()).encode())[:24]+".json"
        gmarker=self.home/".local/share/morphui/gog-launch"/hashed/"5"/gogfile
        self.write(gmarker,{"account":hashed,"product":"5","relative":"Game.exe","app_id":3000000010,"tool":"proton_experimental"})
        epic=self.gogpath.parent/"Epic"/epic_install._folder_name(A,"EpicGame");epic.mkdir(parents=True)
        (epic/"Game.exe").write_bytes(b"exe")
        registry=self.home/".local/share/morphui/legendary"/A/"installed.json"
        self.write(registry,{"EpicGame":{"app_name":"EpicGame","title":"Game","version":"1","executable":"Game.exe","install_path":str(epic),"refresh_token":"PRIVATE","base_urls":["https://cdn.example/game?token=SECRET"]}})
        z=self.create(["setup"])
        gmarker.unlink();registry.unlink()
        result=self.restore(z)
        self.assertEqual(result["recognized"],2)
        self.assertFalse(gmarker.exists(),"Do not revive missing Steam shortcut IDs")
        record=json.loads(registry.read_text())["EpicGame"]
        self.assertEqual(record["install_path"],str(epic));self.assertNotIn("refresh_token",record)
        self.assertEqual(record["base_urls"],["https://cdn.example/game"])
        recovery=json.loads((self.settings/"backup-recovery-123.json").read_text())
        self.assertEqual(recovery["gog:5"]["relative"],"Game.exe")
    def test_missing_drive_does_not_fall_back(self):
        with self.assertRaises(ValueError):self.manager.create("sd:missing",A,["downloads"],{})

if __name__=="__main__":unittest.main()

class BackupRpcTest(unittest.IsolatedAsyncioTestCase):
    async def test_real_plugin_rpc_round_trip_and_cache_reload(self):
        import main
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder);home=root/"home";home.mkdir();settings=root/"settings";settings.mkdir();runtime=root/"runtime";runtime.mkdir()
            owner=SimpleNamespace(pw_uid=os.getuid(),pw_gid=os.getgid())
            storage=SimpleNamespace(_home=lambda:(home,owner),_locations=lambda:[],_JOBS={},_LOCK=__import__("threading").Lock())
            p=Plugin();p._gog_install=storage
            with patch.dict(os.environ,{"DECKY_PLUGIN_SETTINGS_DIR":str(settings)}),patch.object(main,"cache_root",runtime),patch.object(main,"hltb_service",main.hltb_service),patch.object(main,"proton_service",main.proton_service):
                self.assertTrue((await p.backup_destinations())["ok"])
                (settings/"settings.json").write_text('{"enabled":true}')
                z=await p.backup_create("internal",A,["appearance","downloads"],{"morph.downloads.123":"{\"limit\":2}"})
                self.assertTrue(z["ok"],z)
                files=await p.backup_list("internal",A)
                self.assertEqual(len(files["result"]),1)
                name=files["result"][0]["name"]
                preview=await p.backup_inspect("internal",name,A)
                self.assertTrue(preview["ok"],preview)
                (settings/"settings.json").write_text('{"enabled":false}')
                result=await p.backup_restore("internal",name,A,preview["result"]["sha256"],["appearance","downloads"],{"morph.downloads.123":"{}"},[])
                self.assertTrue(result["ok"],result)
                self.assertTrue(json.loads((settings/"settings.json").read_text())["enabled"])
                self.assertTrue(Path(result["result"]["safety"]).is_file())

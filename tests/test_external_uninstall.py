import json, os, pwd, shutil, tempfile, threading, unittest
from pathlib import Path
from types import SimpleNamespace
import gog_install as g

@unittest.skipUnless(os.getuid(), "requires non-root user")
class Removal(unittest.TestCase):
    def test_scoped_removal(self):
        for provider, use_alias in (("gog",False),("epic",False),("gog",True),("epic",True)):
            with tempfile.TemporaryDirectory() as tmp:
                home=Path(tmp).resolve()
                game=home/"Games"/"example"
                game.mkdir(parents=True)
                (game/"app.exe").write_text("test")
                db=home/".local/share/morphui/legendary/123/installed.json"
                db.parent.mkdir(parents=True)
                db.write_text(json.dumps({"abc":{"install_path":str(game)},"other":{}}))
                store=SimpleNamespace(_read=lambda p: json.loads(p.read_text()))
                stub=SimpleNamespace(_LOCK=threading.RLock(),_JOBS={},_STATES={},
                    inspect=lambda *a:{"shortcut":{"app_id":3000000001}},_registry_path=lambda *a:(home/"marker",),
                    _home=lambda:(home,pwd.getpwuid(os.getuid())),
                    _account_and_game=lambda s,a,p:(a,p),_validate=lambda s,a,p:(a,p),
                    _installs=lambda *args:[game],_folder_name=lambda *args:game.name,
                    _locations=lambda s:[{"path":str(game.parent)}])
                # Bazzite: /home maps to /var/home, Legendary records real paths.
                alias=home/"home-alias" if use_alias else home
                if use_alias: alias.symlink_to(home,target_is_directory=True)
                stub._home=lambda:(alias,pwd.getpwuid(os.getuid()))
                stub._locations=lambda s:[{"path":str(alias/"Games")}]
                if provider=="gog": stub._installs=lambda *args:[alias/"Games"/game.name]
                def run(path,token=""):
                    return g.uninstall_managed(stub,stub,stub,store,provider,"123","abc",str(alias/"Games"/game.name if provider=="gog" and path==game else path),token)
                self.assertFalse(run(home)["ok"])
                stub._STATES[1]={"status":"paused"}
                self.assertFalse(run(game)["ok"])
                stub._STATES.clear()
                self.assertTrue(game.exists())
                prefix=home/".local/share/Steam/steamapps/compatdata/3000000001"
                prefix.mkdir(parents=True)
                (prefix/"save").write_text("safe")
                (game/"link").symlink_to(prefix)
                if provider=="epic":
                    wrong=game.parent/"unrelated"
                    wrong.mkdir()
                    original=db.read_bytes()
                    db.write_text(json.dumps({"abc":{"install_path":str(wrong)}}))
                    self.assertFalse(run(wrong)["ok"])
                    db.write_bytes(original)
                plan=run(game)
                self.assertTrue(plan["ok"],plan)
                self.assertEqual(plan["size"],4)
                (game/"slot.sav").write_text("position")
                self.assertFalse(run(game,plan["token"])["ok"])
                plan=run(game)
                self.assertTrue(plan["saves"])
                result=run(game,plan["token"])
                self.assertTrue(result["ok"],result)
                self.assertFalse(game.exists())
                self.assertEqual((prefix/"save").read_text(),"safe")
                self.assertEqual((Path(result["backup"])/"save").read_text(),"safe")
                self.assertFalse((home/".local/share/Trash").exists())
                self.assertIn("other",store._read(db))
                self.assertEqual("abc" in store._read(db),provider=="gog")

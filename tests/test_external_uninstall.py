import json, os, pwd, shutil, tempfile, threading, unittest
from pathlib import Path
from types import SimpleNamespace
import gog_install as g

@unittest.skipUnless(os.getuid() and shutil.which("gio"), "requires non-root gio")
class Removal(unittest.TestCase):
    def test_scoped_removal(self):
        for provider in ("gog","epic"):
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
                    _home=lambda:(home,pwd.getpwuid(os.getuid())),
                    _account_and_game=lambda s,a,p:(a,p),_validate=lambda s,a,p:(a,p),
                    _installs=lambda *args:[game],_folder_name=lambda *args:game.name,
                    _locations=lambda s:[{"path":str(game.parent)}])
                def run(path):
                    return g.uninstall_managed(stub,stub,stub,store,provider,"123","abc",str(path))
                self.assertFalse(run(home)["ok"])
                stub._STATES[1]={"status":"paused"}
                self.assertFalse(run(game)["ok"])
                stub._STATES.clear()
                self.assertTrue(game.exists())
                result=run(game)
                self.assertTrue(result["ok"],result)
                self.assertFalse(game.exists())
                self.assertTrue(list((home/".local/share/Trash/files").glob("*/app.exe")))
                self.assertIn("other",store._read(db))
                self.assertEqual("abc" in store._read(db),provider=="gog")

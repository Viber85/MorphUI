import json, tempfile, unittest
from pathlib import Path
import epic_install, gog_install, gog_launch

class Completion(unittest.TestCase):
    def test_epic_requires_record_and_binary(self):
        with tempfile.TemporaryDirectory() as tmp:
            base=Path(tmp).resolve()
            game=base/"game"
            game.mkdir()
            check=lambda: epic_install._registered_game(base,"p",game)
            self.assertFalse(check())
            row={"install_path":str(game),"executable":"Bin\\Game.exe"}
            def save(): (base/"installed.json").write_text(json.dumps({"p":row}))
            save()
            self.assertFalse(check())
            (game/"Bin").mkdir()
            (game/"Bin/Game.exe").write_bytes(b"test")
            self.assertTrue(check())
            row["needs_verification"]=True
            save()
            self.assertFalse(check())
            row.update(needs_verification=False,executable="../other.exe")
            (base/"other.exe").write_bytes(b"test")
            save()
            self.assertFalse(check())

    def test_gog_manifest(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            (root/"unins000.exe").write_bytes(b"test")
            self.assertFalse(gog_install._has_game_payload(root))
            (root/"Bin").mkdir()
            (root/"Bin/Game.exe").write_bytes(b"test")
            (root/"Secondary.exe").write_bytes(b"test")
            self.assertTrue(gog_install._has_game_payload(root))
            candidates=gog_launch._files(root)
            for path,expected in [("bin\\game.EXE","Bin/Game.exe"),("../Game.exe",None),("unins000.exe",None)]:
                (root/"goggame-12.info").write_text(json.dumps({"playTasks":[{"path":path,"isPrimary":True}]}))
                self.assertEqual(gog_launch._primary_exe(root,"12",candidates),expected)

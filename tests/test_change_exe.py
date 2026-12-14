import json, tempfile, unittest, os, pwd
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
import epic_launch, gog_launch

class ChangeExe(unittest.TestCase):
    def test_change(self):
        with tempfile.TemporaryDirectory() as tmp:
            home=Path(tmp).resolve()
            root=home/"Games"/"example"
            (root/"Bin").mkdir(parents=True)
            for name in ("Game.exe","Bin/Other.exe"):
                (root/name).write_bytes(b"test")
            config=home/".local/share/morphui/legendary/123"
            config.mkdir(parents=True)
            (config/"installed.json").write_text(json.dumps({"abc":{"install_path":str(root),"executable":"Game.exe"}}))
            stub=SimpleNamespace(_home=lambda:(home,pwd.getpwuid(os.getuid())),
                _read=lambda p:json.loads(p.read_text()) if p.is_file() else None,
                _binary=lambda:"legendary",_validate=lambda s,a,p:(a,p),
                _account_and_game=lambda s,a,p:(a,p),_folder_name=lambda a,p:root.name,
                _locations=lambda s:[{"path":str(root.parent)}])
            args=(stub,stub,stub,"123","abc")
            aid=3000000001
            for name,tool in (("Game.exe","proton_9"),("Bin/Other.exe",None)):
                result=epic_launch.save(*args,aid,name,tool)
                self.assertTrue(result["ok"],result)
                info=epic_launch.inspect(*args)["shortcut"]
                self.assertEqual((info["relative"],info["tool"],info["app_id"]),(name,"proton_9",aid))
            self.assertFalse(epic_launch.save(*args,aid,"../outside.exe")["ok"])
            with patch.object(gog_launch,"_installs",return_value=[root]):
                a=(stub,stub,"123","456")
                self.assertTrue(gog_launch.register(*a,str(root),"Game.exe",aid)["ok"])
                self.assertTrue(gog_launch.finalize(*a,aid,"proton_9")["ok"])
                self.assertTrue(gog_launch.register(*a,str(root),"Bin/Other.exe",aid)["ok"])
                info=gog_launch.inspect(*a)["shortcut"]
                self.assertEqual((info["relative"],info["tool"],info["app_id"]),("Bin/Other.exe","proton_9",aid))
                self.assertFalse(gog_launch.register(*a,str(root),"Game.exe",aid+1)["ok"])

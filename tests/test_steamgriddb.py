import unittest
from unittest.mock import patch, MagicMock
import tempfile
from pathlib import Path
import main

class SteamGridDBTests(unittest.TestCase):
    def test_invalid_key(self):
        self.assertFalse(main.sgdb_verify("bad")["ok"])
    def test_save_only_verified_key(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "steamgriddb.key"
            with patch.object(main, "sgdb_path", return_value=path), patch.object(main, "sgdb_verify", return_value={"ok": False}):
                self.assertFalse(main.sgdb_save("bad")["ok"])
                self.assertFalse(path.exists())
            with patch.object(main, "sgdb_path", return_value=path), patch.object(main, "sgdb_verify", return_value={"ok": True}):
                self.assertTrue(main.sgdb_save("a"*32)["ok"])
                self.assertEqual(main.sgdb_status(), {"configured": True})
                self.assertEqual(path.stat().st_mode & 0o777, 0o600)

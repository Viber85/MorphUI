import importlib.util
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch


class StartupTest(unittest.IsolatedAsyncioTestCase):
    async def test_core_starts_without_html_parser_or_store(self):
        base = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as root, patch.dict(os.environ, DECKY_PLUGIN_SETTINGS_DIR=root), patch.dict(sys.modules, {"html.parser": None}):
            spec = importlib.util.spec_from_file_location("startup_check", base / "main.py")
            backend = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(backend)
            plugin = backend.Plugin()
            await plugin._main()
            self.assertIsNone(backend._store)
            Path(root, "settings.json").write_text('{"enabled":true}')
            with patch.object(backend, "bundled", side_effect=ImportError), self.assertLogs("MorphUI", level="ERROR"):
                self.assertEqual(await plugin.get_store_metadata(42), {})
            self.assertEqual(await plugin.get_settings(), {"enabled": True})
            self.assertEqual((await plugin.get_installed_version())["version"], json.loads((base / "package.json").read_text())["version"])
            with patch("urllib.request.urlopen", side_effect=OSError), self.assertLogs("MorphUI", level="WARNING"):
                self.assertEqual(await plugin.get_store_metadata(42), {})
            self.assertIsNotNone(backend._store)
            await plugin._unload()

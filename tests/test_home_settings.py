import os
import pathlib
import tempfile
import unittest
from unittest.mock import patch
import main

class HomeSettingsTest(unittest.IsolatedAsyncioTestCase):
    async def test_saved_preference_survives_reload(self):
        with tempfile.TemporaryDirectory() as root, patch.dict(os.environ, DECKY_PLUGIN_SETTINGS_DIR=root):
            self.assertEqual(main.read_settings(), {"missing": True})
            for value in (True, False):
                plugin = main.Plugin()
                self.assertTrue(await plugin.set_enabled(value))
                await plugin._unload()
                self.assertEqual(await main.Plugin().get_settings(), {"enabled": value})
            pathlib.Path(root, "settings.json").write_text('{"enabled":"false"}')
            with self.assertRaises(ValueError):
                main.read_settings()

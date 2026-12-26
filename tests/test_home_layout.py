import json
import os
import pathlib
import tempfile
import unittest
from unittest.mock import patch
import main

class HomeLayoutTest(unittest.IsolatedAsyncioTestCase):
    async def test_selection_persists_without_touching_existing_settings(self):
        with tempfile.TemporaryDirectory() as root, patch.dict(os.environ, DECKY_PLUGIN_SETTINGS_DIR=root):
            plugin = main.Plugin()
            self.assertEqual(await plugin.get_home_layout(), {"ok": True, "layout": "classic"})
            path = pathlib.Path(root, "appearance.json")
            path.write_text('{"cardGap":125,"accent":"#aaaaaa"}')
            self.assertTrue(await plugin.set_enabled(True))
            self.assertEqual(await plugin.save_home_layout("test-layout"), {"ok": True, "layout": "test-layout"})
            self.assertEqual(await main.Plugin().get_home_layout(), {"ok": True, "layout": "test-layout"})
            self.assertEqual(await main.Plugin().get_settings(), {"enabled": True})
            self.assertEqual(json.loads(path.read_text()), {"cardGap":125,"accent":"#aaaaaa"})
            self.assertFalse((await plugin.save_home_layout("../bad"))["ok"])
            self.assertEqual((await plugin.get_home_layout())["layout"], "test-layout")
            self.assertTrue((await plugin.save_home_layout("classic"))["ok"])
            self.assertEqual((await main.Plugin().get_home_layout())["layout"], "classic")

    async def test_invalid_selection_file_does_not_replace_settings(self):
        with tempfile.TemporaryDirectory() as root, patch.dict(os.environ, DECKY_PLUGIN_SETTINGS_DIR=root):
            path = pathlib.Path(root, "home-layout.json")
            path.write_text('{"layout":12}')
            self.assertFalse((await main.Plugin().get_home_layout())["ok"])
            self.assertEqual(path.read_text(), '{"layout":12}')

import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from main import Plugin


class SavedColorsTests(unittest.IsolatedAsyncioTestCase):
    async def test_persistent_shared_palette_and_duplicate_prevention(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            self.assertEqual(await plugin.get_saved_colors(), {"ok": True, "colors": []})
            self.assertTrue((await plugin.update_saved_color("add", "#ABCDEF"))["ok"])
            self.assertTrue((await plugin.update_saved_color("add", "#abcdef"))["ok"])
            self.assertEqual((await Plugin().get_saved_colors())["colors"], ["#abcdef"])
            self.assertEqual(json.loads((Path(folder) / "saved-colors.json").read_text()), ["#abcdef"])
            self.assertFalse((Path(folder) / "appearance.json").exists())
            self.assertTrue((await plugin.update_saved_color("remove", "#ABCDEF"))["ok"])
            self.assertEqual((await Plugin().get_saved_colors())["colors"], [])

    async def test_limit_invalid_and_corrupt_file(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            for i in range(12):
                self.assertTrue((await plugin.update_saved_color("add", f"#{i:06x}"))["ok"])
            self.assertFalse((await plugin.update_saved_color("add", "#ffffff"))["ok"])
            self.assertFalse((await plugin.update_saved_color("add", "red"))["ok"])
            self.assertFalse((await plugin.update_saved_color("bad", "#ffffff"))["ok"])
            self.assertEqual(len((await plugin.get_saved_colors())["colors"]), 12)
            self.assertTrue((await plugin.update_saved_color("remove", "#000001"))["ok"])
            self.assertTrue((await plugin.update_saved_color("add", "#ffffff"))["ok"])
            p = Path(folder) / "saved-colors.json"
            p.write_text("{}")
            self.assertFalse((await plugin.update_saved_color("add", "#aabbcc"))["ok"])
            self.assertEqual(p.read_text(), "{}")

import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from main import Plugin


class AppearanceMenuFocusTests(unittest.IsolatedAsyncioTestCase):
    async def test_old_settings_and_both_focus_styles(self):
        old = dict(accent="", background="", surface="", primary="", secondary="",
                   cardSize=100, cardRadius=-1, cardGap=100, cardShape="default")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            legacy = await plugin.save_appearance(old)
            self.assertTrue(legacy["ok"])
            self.assertEqual(legacy["appearance"]["menuFocus"], "line")
            for mode in ("full", "line"):
                result = await plugin.save_appearance({**old, "menuFocus": mode})
                self.assertTrue(result["ok"])
                saved = await plugin.get_appearance()
                self.assertEqual(saved["appearance"]["menuFocus"], mode)
                self.assertEqual(json.loads((Path(folder) / "appearance.json").read_text())["menuFocus"], mode)
            result = await plugin.save_appearance({**old, "menuFocus": "other"})
            self.assertFalse(result["ok"])
            self.assertEqual((await plugin.get_appearance())["appearance"]["menuFocus"], "line")

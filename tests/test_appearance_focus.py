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

    async def test_outline_colors_are_independent_and_legacy_safe(self):
        old = dict(accent="#e52561", background="", surface="", primary="", secondary="",
                   cardSize=100, cardRadius=-1, cardGap=100, cardShape="default")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            legacy = await plugin.save_appearance(old)
            self.assertTrue(legacy["ok"])
            self.assertEqual(legacy["appearance"]["cardOutline"], "")
            self.assertEqual(legacy["appearance"]["playOutline"], "")
            saved = await plugin.save_appearance({**old, "cardOutline": "#102030", "playOutline": "#fedcba"})
            self.assertTrue(saved["ok"])
            self.assertEqual((await plugin.get_appearance())["appearance"]["cardOutline"], "#102030")
            self.assertEqual((await plugin.get_appearance())["appearance"]["playOutline"], "#fedcba")
            self.assertFalse((await plugin.save_appearance({**old, "cardOutline": "red"}))["ok"])

    async def test_outline_widths_migrate_and_validate_independently(self):
        old = dict(accent="", background="", surface="", primary="", secondary="",
                   cardSize=100, cardRadius=-1, cardGap=100, cardShape="default")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            legacy = await plugin.save_appearance(old)
            self.assertTrue(legacy["ok"])
            self.assertEqual(legacy["appearance"]["cardOutlineWidth"], 1)
            self.assertEqual(legacy["appearance"]["playOutlineWidth"], 1)
            self.assertTrue((await plugin.save_appearance({**old, "cardOutlineWidth": 0, "playOutlineWidth": 6}))["ok"])
            saved = (await Plugin().get_appearance())["appearance"]
            self.assertEqual((saved["cardOutlineWidth"], saved["playOutlineWidth"]), (0, 6))
            for bad in (-1, 7, 2.5, True, "2"):
                self.assertFalse((await plugin.save_appearance({**old, "cardOutlineWidth": bad}))["ok"])
                self.assertFalse((await plugin.save_appearance({**old, "playOutlineWidth": bad}))["ok"])
            self.assertEqual((await plugin.get_appearance())["appearance"]["playOutlineWidth"], 6)

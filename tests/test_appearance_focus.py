import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from main import Plugin


class AppearanceMenuFocusTests(unittest.IsolatedAsyncioTestCase):
    async def test_motion_profiles_save_restore_and_validation(self):
        from backup_manager import shape
        home = {'enabled': False, 'mode': 0, 'duration': 350, 'intensity': 65, 'scale': 108, 'ease': 0, 'edge': True, 'focus': True, 'fadeIn': True, 'fadeOut': True, 'stagger': True, 'cross': False, 'bgFade': True, 'textFade': True, 'edgeWidth': 16, 'opacity': 65, 'fadeDuration': 400, 'staggerDelay': 55, 'bgDuration': 650, 'textDuration': 230, 'edgeDirection': 0, 'screen': 5, 'screenDuration': 350, 'screenIntensity': 65}
        library = dict(home, enabled=True, mode=3, duration=440)
        data = dict(accent="", background="", surface="", primary="", secondary="",
                    cardSize=100, cardRadius=-1, cardGap=100, cardShape="default",
                    motion={"home": home, "library": library})
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            self.assertTrue((await plugin.save_appearance(data, "ribbon"))["ok"])
            saved = (await plugin.get_appearance())["appearance"]
            self.assertEqual(saved["motion"], data["motion"])
            restored = shape("appearance.json", saved, "", {})
            self.assertEqual(restored["motion"], data["motion"])
            library["duration"] = True
            self.assertFalse((await plugin.save_appearance(data))["ok"])
            with self.assertRaises(ValueError):
                shape("appearance.json", data, "", {})
            self.assertEqual((await plugin.get_appearance())["appearance"]["motion"]["library"]["duration"], 440)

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

    async def test_layout_geometry_isolated_and_global_colors_shared(self):
        old = dict(accent="#e52561", background="", surface="", primary="", secondary="",
                   cardSize=110, cardRadius=7, cardGap=85, cardShape="poster")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            path = Path(folder) / "appearance.json"
            path.write_text(json.dumps(old))
            self.assertEqual((await plugin.get_appearance())["appearance"], old)
            before = (await plugin.get_appearance("compact"))["appearance"]
            self.assertEqual((before["cardSize"], before["accent"]), (100, "#e52561"))
            saved = await plugin.save_appearance({**old, "accent": "#ff8800", "cardSize": 80,
                                                   "cardGapX": 0, "cardGapY": 150, "cardShape": "wide"}, "compact")
            self.assertTrue(saved["ok"])
            classic = (await plugin.get_appearance())["appearance"]
            compact = (await plugin.get_appearance("compact"))["appearance"]
            self.assertEqual((classic["accent"], compact["accent"]), ("#ff8800", "#ff8800"))
            self.assertEqual((classic["cardSize"], classic["cardShape"], classic["cardGap"]), (110, "poster", 85))
            self.assertEqual((compact["cardSize"], compact["cardShape"], compact["cardGapX"], compact["cardGapY"]), (80, "wide", 0, 150))
            self.assertTrue((await plugin.save_appearance({**old, "accent": "#123456", "cardSize": 120}))["ok"])
            compact = (await Plugin().get_appearance("compact"))["appearance"]
            self.assertEqual((compact["cardSize"], compact["accent"]), (80, "#123456"))
            self.assertEqual(json.loads(path.read_text())["layoutGeometry"]["compact"]["cardGapX"], 0)
            for invalid in ("../oops", "bad/id", "", 4):
                self.assertFalse((await plugin.save_appearance(old, invalid))["ok"])
                self.assertFalse((await plugin.get_appearance(invalid))["ok"])
            self.assertEqual((await plugin.get_appearance())["appearance"]["cardSize"], 120)

    async def test_stats_and_screenshot_settings_are_global_and_validated(self):
        old = dict(accent="", background="", surface="", primary="", secondary="",
                   cardSize=100, cardRadius=-1, cardGap=100, cardShape="default")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            legacy = await plugin.save_appearance(old)
            self.assertEqual(legacy["appearance"]["statsOpacity"], -1)
            self.assertEqual(legacy["appearance"]["screenshotOutlineWidth"], 1)
            new = dict(statsColor="#123456", statsOpacity=0, screenshotOutline="#abcdef", screenshotOutlineWidth=6)
            self.assertTrue((await plugin.save_appearance({**old, **new}, "showcase"))["ok"])
            for layout in ("classic", "showcase", "data", "future"):
                actual = (await Plugin().get_appearance(layout))["appearance"]
                self.assertEqual({k: actual[k] for k in new}, new)
            for key, bad in [("statsOpacity", -2), ("statsOpacity", 101), ("statsOpacity", True),
                             ("screenshotOutlineWidth", 7), ("screenshotOutlineWidth", -1),
                             ("statsColor", "red"), ("screenshotOutline", "#abc")]:
                self.assertFalse((await plugin.save_appearance({**old, **new, key: bad}))["ok"])
            self.assertEqual((await plugin.get_appearance())["appearance"]["statsOpacity"], 0)


    async def test_data_profile_keeps_other_layout_geometry_and_global_appearance(self):
        old = dict(accent="#e52561", background="", surface="", primary="", secondary="",
                   cardSize=110, cardRadius=5, cardGap=100, cardShape="poster")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            self.assertTrue((await plugin.save_appearance(old, "classic"))["ok"])
            self.assertTrue((await plugin.save_appearance({**old, "cardSize": 80, "cardShape": "square"}, "showcase"))["ok"])
            self.assertTrue((await plugin.save_appearance({**old, "cardSize": 120, "cardShape": "wide",
                "cardGapX": 25, "cardGapY": 150, "statsColor": "#123456", "statsOpacity": 35,
                "screenshotOutline": "#abcdef", "screenshotOutlineWidth": 4}, "data"))["ok"])
            for layout, size, shape in (("classic", 110, "poster"), ("showcase", 80, "square"), ("data", 120, "wide")):
                actual = (await Plugin().get_appearance(layout))["appearance"]
                self.assertEqual((actual["cardSize"], actual["cardShape"]), (size, shape))
                self.assertEqual((actual["statsOpacity"], actual["statsColor"], actual["screenshotOutlineWidth"]), (35, "#123456", 4))
            self.assertTrue((await plugin.save_home_layout("data"))["ok"])
            self.assertEqual((await Plugin().get_home_layout())["layout"], "data")

    async def test_details_and_button_outlines_global(self):
        old = dict(accent="", background="", surface="", primary="", secondary="",
                   cardSize=100, cardRadius=-1, cardGap=100, cardShape="default")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            legacy = await plugin.save_appearance(old)
            self.assertEqual(legacy["appearance"]["detailOutlineWidth"], 1)
            self.assertEqual(legacy["appearance"]["buttonOutlineWidth"], 2)
            new = dict(detailOutline="#123456", detailOutlineWidth=0, buttonOutline="#abcdef", buttonOutlineWidth=6)
            self.assertTrue((await plugin.save_appearance({**old, **new}, "data"))["ok"])
            for layout in ("classic", "showcase", "data", "future"):
                actual = (await Plugin().get_appearance(layout))["appearance"]
                self.assertEqual({k: actual[k] for k in new}, new)
            for key, bad in [("detailOutlineWidth", -1), ("buttonOutlineWidth", 7), ("buttonOutlineWidth", True), ("detailOutline", "red"), ("buttonOutline", "#abc")]:
                self.assertFalse((await plugin.save_appearance({**old, **new, key: bad}))["ok"])

    async def test_feature_layout_defaults_and_overrides(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            for layout, key, initial in (("coverflow", "cardOutlineWidth", 4), ("immersive", "playOutlineWidth", 3), ("ribbon", "cardOutlineWidth", 3)):
                self.assertTrue((await plugin.save_home_layout(layout))["ok"])
                self.assertEqual((await Plugin().get_home_layout())["layout"], layout)
                profile = (await plugin.get_appearance(layout))["appearance"]
                self.assertEqual(profile[key], initial)
                settings = dict(accent="#abcdef", background="", surface="", primary="", secondary="")
                self.assertTrue((await plugin.save_appearance({**settings, **profile, key: 0}, layout))["ok"])
                self.assertEqual((await Plugin().get_appearance(layout))["appearance"][key], 0)
            self.assertEqual((await plugin.get_appearance("classic"))["appearance"]["accent"], "#abcdef")

    async def test_card_skew_layout_profiles_are_independent_and_strict(self):
        base = dict(accent="", background="", surface="", primary="", secondary="",
                    cardSize=100, cardRadius=-1, cardGap=100, cardShape="default")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR": folder}):
            plugin = Plugin()
            self.assertTrue((await plugin.save_appearance(base))["ok"])
            self.assertEqual((await plugin.get_appearance())["appearance"]["cardSkew"], 0)
            self.assertTrue((await plugin.get_appearance())["appearance"]["cardSkewHomeOnly"])
            self.assertTrue((await plugin.save_appearance({**base, "cardSkew": -8, "cardSkewHomeOnly": False}, "ribbon"))["ok"])
            self.assertTrue((await plugin.save_appearance({**base, "cardSkew": 15, "cardSkewHomeOnly": True}, "data"))["ok"])
            for layout, angle, only in (("classic", 0, True), ("ribbon", -8, False), ("data", 15, True)):
                saved = (await Plugin().get_appearance(layout))["appearance"]
                self.assertEqual((saved["cardSkew"], saved["cardSkewHomeOnly"]), (angle, only))
            for bad in (-16, 16, True, 2.5, "8"):
                self.assertFalse((await plugin.save_appearance({**base, "cardSkew": bad}, "ribbon"))["ok"])
            for bad in (0, 1, None, "false"):
                self.assertFalse((await plugin.save_appearance({**base, "cardSkewHomeOnly": bad}, "ribbon"))["ok"])
            self.assertEqual((await plugin.get_appearance("ribbon"))["appearance"]["cardSkew"], -8)

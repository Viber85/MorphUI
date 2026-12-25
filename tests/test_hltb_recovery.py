import os
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import patch
import hltb
from main import Plugin

def candidate(title, seconds=36000):
    return {"game_name": title, "game_id": 42, "comp_main": seconds,
            "comp_plus": 43200, "comp_100": 72000}

class HltbRecoveryTests(unittest.TestCase):
    def test_exact_edition_wins_over_base_game(self):
        rows = [candidate("Example Game"), candidate("Example Game Remastered", 72000)]
        self.assertEqual(hltb._selected_result("Example Game Remastered", rows)["main"], 20)

    def test_fallback_and_legacy_miss_retry(self):
        with tempfile.TemporaryDirectory() as folder:
            service = hltb.HltbService(Path(folder) / "hltb.json")
            service._cache["42"] = {"query": "Example Game Deluxe Edition", "timestamp": time.time(), "data": None}
            with patch.object(hltb, "_search", side_effect=[[], [candidate("Example Game")]]) as search:
                result = service.lookup(42, "Example Game Deluxe Edition")
                self.assertEqual(result["status"], "ok")
                self.assertEqual(result["data"]["main"], 10)
                self.assertEqual(search.call_count, 2)
                self.assertEqual(search.call_args.args[0], "Example Game")
                self.assertTrue(service.lookup(42, "Example Game Deluxe Edition")["cached"])
                self.assertEqual(search.call_count, 2)

    def test_true_miss_cached_and_network_errors_not_cached(self):
        with tempfile.TemporaryDirectory() as folder:
            service = hltb.HltbService(Path(folder) / "hltb.json")
            with patch.object(hltb, "_search", return_value=[]) as search:
                self.assertEqual(service.lookup(42, "Example")["status"], "unavailable")
                self.assertTrue(service.lookup(42, "Example")["cached"])
                self.assertEqual(search.call_count, 1)
            with patch.object(hltb, "_search", side_effect=OSError("Network")) as search:
                self.assertEqual(service.lookup(31, "Other")["status"], "error")
                self.assertEqual(service.lookup(31, "Other")["status"], "error")
                self.assertEqual(search.call_count, 2)

class CompletedHltbTests(unittest.IsolatedAsyncioTestCase):
    async def test_merge_only_unknown_values_and_account_scoped(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR":folder}):
            plugin = Plugin()
            row = {"key":"steam:42","gameId":42,"source":"steam","title":"Game","firstPlayed":"",
                   "completed":"2024-12-01","playtime":120,"hltb":None,"hltbExtras":120,
                   "unlocked":1,"total":2}
            self.assertTrue((await plugin.save_completed_games("123",[row]))["ok"])
            self.assertTrue((await plugin.save_completed_games("124",[row]))["ok"])
            result = await plugin.backfill_completed_hltb("123", [
                {"key":"steam:42","hltb":60,"hltbExtras":300,"hltbCompletionist":180},
                {"key":"steam:99","hltb":100}])
            self.assertTrue(result["ok"])
            self.assertEqual(result["entries"], [{**row,"hltb":60,"hltbCompletionist":180}])
            result = await plugin.backfill_completed_hltb("123",[{"key":"steam:42","hltb":999}])
            self.assertEqual(result["entries"][0]["hltb"],60)
            self.assertEqual((await plugin.get_completed_games("124"))["entries"],[row])

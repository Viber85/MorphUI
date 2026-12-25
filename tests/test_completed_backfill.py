import os,tempfile,unittest
from unittest.mock import patch
from main import Plugin
class BackfillTests(unittest.IsolatedAsyncioTestCase):
    async def test_only_missing_dates_and_exact_upgrade(self):
        with tempfile.TemporaryDirectory() as folder,patch.dict(os.environ,{"DECKY_PLUGIN_SETTINGS_DIR":folder}):
            p=Plugin()
            row={"key":"steam:42","gameId":42,"source":"steam","title":"Game","completed":"2024-12-01","firstPlayed":"","playtime":120,"hltb":60,"unlocked":1,"total":2}
            self.assertTrue((await p.save_completed_games("123",[row]))["ok"])
            r=await p.backfill_completed_dates("123",[{"key":"steam:42","firstPlayed":"2024-01-01","firstPlayedSource":"achievement"}])
            self.assertEqual(r["entries"][0]["firstPlayedSource"],"achievement")
            r=await p.backfill_completed_dates("123",[{"key":"steam:42","firstPlayed":"2023-01-01"}])
            self.assertEqual(r["entries"][0]["firstPlayed"],"2023-01-01")
            self.assertNotIn("firstPlayedSource",r["entries"][0])
            r=await p.backfill_completed_dates("123",[{"key":"steam:42","firstPlayed":"2022-01-01"}])
            self.assertEqual(r["entries"][0]["firstPlayed"],"2023-01-01")
            self.assertEqual(r["entries"][0]["playtime"],120)

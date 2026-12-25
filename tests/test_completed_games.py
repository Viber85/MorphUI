import os
import tempfile
import unittest
from unittest.mock import patch
from main import Plugin

class CompletedGamesTest(unittest.IsolatedAsyncioTestCase):
    async def test_roundtrip_account_isolation_and_validation(self):
        row = dict(key="steam:42",source="steam",gameId=42,title="Test",playtime=120,hltb=None,unlocked=2,total=5,firstPlayed="",completed="2024-01-30")
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"DECKY_PLUGIN_SETTINGS_DIR":folder}):
            plugin=Plugin()
            self.assertEqual((await plugin.get_completed_games("123"))["entries"],[])
            self.assertTrue((await plugin.save_completed_games("123",[row]))["ok"])
            self.assertEqual((await plugin.get_completed_games("123"))["entries"],[row])
            self.assertEqual((await plugin.get_completed_games("456"))["entries"],[])
            for bad in [{**row,"key":"epic:42"},{**row,"completed":"2024-02-31"},{**row,"unlocked":6},{**row,"firstPlayed":"2025-01-01"}]:
                self.assertFalse((await plugin.save_completed_games("123",[bad]))["ok"])
            self.assertFalse((await plugin.save_completed_games("123",[row,row]))["ok"])
            self.assertFalse((await plugin.save_completed_games("../123",[row]))["ok"])
            self.assertEqual((await plugin.get_completed_games("123"))["entries"],[row])
            self.assertTrue((await plugin.save_completed_games("123",[]))["ok"])
            self.assertEqual((await plugin.get_completed_games("123"))["entries"],[])

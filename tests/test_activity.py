import os,tempfile,unittest
from unittest.mock import patch
from main import Plugin
class ActivityTests(unittest.IsolatedAsyncioTestCase):
    async def test_store_repeated_snapshots_account_scope_range_and_validation(self):
        row={"id":"abc","appId":42,"key":"steam:42","title":"Game","source":"steam","start":1000,"end":6000,"spans":[[1000,6000]]}
        with tempfile.TemporaryDirectory() as folder,patch.dict(os.environ,{"DECKY_PLUGIN_SETTINGS_DIR":folder}):
            p=Plugin()
            self.assertTrue((await p.save_activity_sessions("123",[row]))["ok"])
            newer={**row,"end":15000,"spans":[[1000,6000],[12000,15000]]}
            self.assertTrue((await p.save_activity_sessions("123",[newer]))["ok"])
            self.assertTrue((await p.save_activity_sessions("123",[row]))["ok"])
            self.assertEqual((await p.get_game_activity("123",0,20000))["sessions"],[newer])
            self.assertEqual((await p.get_game_activity("456",0,20000))["sessions"],[])
            self.assertEqual((await p.get_game_activity("123",15000,20000))["sessions"],[])
            self.assertFalse((await p.save_activity_sessions("123",[{**newer,"spans":[[1000,6000],[5000,15000]]}]))["ok"])
            self.assertFalse((await p.save_activity_sessions("../123",[row]))["ok"])

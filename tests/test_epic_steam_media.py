import unittest
import json
import store_metadata
import external_details

class EpicSteamMedia(unittest.TestCase):
    def test_exact_title_and_media(self):
        def read(url):
            if "storesearch" in url:
                return json.dumps({"items":[{"type":"app","name":"20 Minutes Till Dawn","id":1966900},{"type":"app","name":"20 Minutes Till Dawn DLC","id":2685140}]})
            self.assertIn("appids=1966900",url)
            return json.dumps({"1966900":{"success":True,"data":{"steam_appid":1966900,"short_description":"Survival roguelite","screenshots":[{"path_full":"https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1966900/ss_test.jpg"}]}}})
        result=store_metadata.lookup_title("20 Minutes Till Dawn",transport=read)
        self.assertEqual(result["steam_appid"],1966900)
        self.assertEqual(result["description"],"Survival roguelite")
        self.assertEqual(len(result["screenshots"]),1)
    def test_curl_rejects_other_hosts(self):
        with self.assertRaises(ValueError):
            store_metadata.system_curl("https://example.com/api/appdetails")

import unittest
from unittest.mock import patch
import store_metadata
import tempfile
from pathlib import Path
import hltb
import json
import time

class RecommendationTest(unittest.TestCase):
    def test_extract_real_theme_and_metadata(self):
        data={"7":{"success":True,"data":{"steam_appid":7,"type":"game","short_description":"A cyberpunk open-world RPG featuring stealth.","genres":[{"description":"RPG"},{"description":"Action"}]}}}
        parsed=store_metadata.parse(data,7)
        features=store_metadata.recommendation_features(parsed)
        self.assertEqual(features["genres"],["RPG","Action"])
        self.assertIn("Cyberpunk",features["tags"])
        self.assertIn("Stealth",features["tags"])
        self.assertEqual(features["kind"],"game")
        self.assertNotIn("Horror",features["tags"])
    def test_metadata_lookup_uses_id_or_public_title_without_history(self):
        with patch.object(store_metadata,"lookup",return_value={"genres":["Action"],"storeTags":["Stealth"]}) as lookup:
            self.assertEqual(store_metadata.recommendation_metadata(3,"Game")["genres"],["Action"])
            lookup.assert_called_once_with(3)
        with patch.object(store_metadata,"lookup_title",return_value={"kind":"game"}) as lookup:
            self.assertEqual(store_metadata.recommendation_metadata(0,"Game")["kind"],"game")
            self.assertEqual(store_metadata.recommendation_metadata(0,"/tmp/game.exe"),{})
            lookup.assert_called_once_with("Game",transport=store_metadata.system_curl)
    def test_hltb_bulk_main_does_not_change_default_extras(self):
        with tempfile.TemporaryDirectory() as root:
            path=Path(root)/"hltb.json"
            path.write_text(json.dumps({"1":{"query":"Game","timestamp":time.time(),"data":{"main":4,"extras":8},"search_revision":hltb.SEARCH_REVISION}}))
            service=hltb.HltbService(path)
            self.assertEqual(service.cached_bulk([{"id":1,"title":"Game"}])["entries"][0]["extras"],8)
            self.assertEqual(service.cached_bulk([{"id":1,"title":"Game"}],"main")["entries"][0]["main"],4)
            self.assertEqual(service.cached_bulk([{"id":1,"title":"Wrong"}],"main"),{"entries":[]})

    def test_external_catalog_and_gog_public_product_fallback(self):
        epic=store_metadata.provider_recommendation_features("epic","title",{"metadata":{"description":"A cyberpunk stealth RPG","genres":[{"name":"RPG"}]}},{"genres":[]})
        self.assertIn("RPG",epic["genres"])
        self.assertIn("Cyberpunk",epic["tags"])
        calls=[]
        def read(url):
            calls.append(url)
            return json.dumps({"id":123,"description":{"lead":"A dark fantasy adventure"},"genres":[{"name":"Adventure"}]})
        gog=store_metadata.provider_recommendation_features("gog","123",{},{"genres":[],"tags":[]},read=read)
        self.assertEqual(len(calls),1)
        self.assertIn("/products/123?",calls[0])
        self.assertIn("Adventure",gog["genres"])
        self.assertIn("Dark fantasy",gog["tags"])
        invalid=store_metadata.provider_recommendation_features("gog","../../private",{},{"genres":[]},read=read)
        self.assertEqual(len(calls),1)
        self.assertEqual(invalid["genres"],[])


    def test_extract_real_steam_store_tag_anchors_not_other_link_text(self):
        html = '<div><a class="app_tag" href="/tags/en/Stealth"> Stealth </a><a class="app_tag"> Cyberpunk </a><a class="app_tag">+</a><a class="unrelated">Not a tag</a><a class="app_tag">Stealth</a></div>'
        with patch.object(store_metadata,"lookup",return_value={"genres":["RPG"],"kind":"game"}), patch.object(store_metadata,"_recommend_fetch",return_value=html) as fetch:
            data=store_metadata.recommendation_metadata(3,"Game")
            self.assertEqual(data["storeTags"],["Stealth","Cyberpunk"])
            fetch.assert_called_once_with("https://store.steampowered.com/app/3/?l=english")

    def test_fallback_keeps_genres_if_store_tags_unavailable(self):
        with patch.object(store_metadata,"lookup",return_value={"genres":["RPG"],"kind":"game"}), patch.object(store_metadata,"_recommend_fetch",side_effect=OSError("unavailable")):
            data=store_metadata.recommendation_metadata(3,"Game")
            self.assertEqual(data["genres"],["RPG"])
            self.assertNotIn("storeTags",data)

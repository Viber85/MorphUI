import unittest
from store_metadata import parse
class StoreMetadataTest(unittest.TestCase):
    def test_metadata(self):
        payload={"1":{"success":True,"data":{"short_description":"<b>Hello</b> &amp; world","screenshots":[{"path_full":"https://shared.fastly.steamstatic.com/a.jpg"},{"path_full":"https://example.com/b.jpg"}]}}}
        result=parse(payload,1)
        self.assertIn("& world",result["description"])
        self.assertEqual(len(result["screenshots"]),1)
        self.assertEqual(parse(payload,2),{})

    def test_requirements(self):
        data={"pc_requirements":{"minimum":"<li>Memory: 16 GB</li><li><strong>Storage:</strong> 70 GB available space</li>"}}
        result=parse({"42":{"success":True,"data":data}},42)
        self.assertEqual(result["estimated_gb"],70)
        data["pc_requirements"]["minimum"]="Memory: 16 GB RAM"
        self.assertNotIn("estimated_gb",parse({"42":{"success":True,"data":data}},42))

    def test_web_fallback(self):
        from unittest.mock import patch
        import store_metadata as store
        page='<meta property="og:description" content="Test &amp; game"><img src="https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/42/ss_test.jpg"><img src="https://shared.fastly.steamstatic.com/apps/77/ss_other.jpg">'
        with patch.object(store,"_cache",{}),patch.object(store,"fetch",side_effect=["{}",page]):
            result=store.lookup(42)
            self.assertEqual(result["description"],"Test & game")
            self.assertEqual(len(result["screenshots"]),1)

    def test_parse_without_html_package(self):
        import runpy
        import sys
        from pathlib import Path
        from unittest.mock import patch
        with patch.dict(sys.modules, {"html": None, "html.parser": None}):
            module = runpy.run_path(str(Path(__file__).resolve().parents[1] / "store_metadata.py"))
            payload = {"1":{"success":True,"data":{"short_description":"A &amp; B","screenshots":[{"path_full":"https://shared.fastly.steamstatic.com/a.jpg"}]}}}
            result = module["parse"](payload, 1)
            self.assertEqual(result["description"], "A & B")
            self.assertEqual(len(result["screenshots"]), 1)

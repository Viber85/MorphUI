import json
import pathlib
import tempfile
import unittest
import updates
class UpdateTest(unittest.TestCase):
    def test_release_source_and_version(self):
        with tempfile.TemporaryDirectory() as td:
            p=pathlib.Path(td)/"package.json"
            p.write_text(json.dumps({"version":"0.1.0"}))
            asset={"name":"morphui-v0.1.1.zip","size":10000,"digest":"sha256:"+"a"*64,"browser_download_url":"https://github.com/Viber85/MorphUI/releases/download/v0.1.1/morphui-v0.1.1.zip"}
            feed=[{"tag_name":"v0.1.1","assets":[asset],"body":"test"}]
            data=updates.validate_github_feed(p,json.dumps(feed))
            self.assertTrue(data["available"])
            self.assertEqual(data["latest"]["sha256"],"a"*64)
            asset["browser_download_url"]="https://example.com/bad.zip"
            self.assertFalse(updates.validate_github_feed(p,json.dumps(feed))["available"])

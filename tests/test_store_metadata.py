import unittest
from store_metadata import parse
class StoreMetadataTest(unittest.TestCase):
    def test_metadata(self):
        payload={"1":{"success":True,"data":{"short_description":"<b>Hello</b> &amp; world","screenshots":[{"path_full":"https://shared.fastly.steamstatic.com/a.jpg"},{"path_full":"https://example.com/b.jpg"}]}}}
        result=parse(payload,1)
        self.assertIn("& world",result["description"])
        self.assertEqual(len(result["screenshots"]),1)
        self.assertEqual(parse(payload,2),{})

import json
import unittest
from types import SimpleNamespace
import store_metadata as store
import external_details as media

class MediaLookup(unittest.TestCase):
    def test_title(self):
        rows=[{"name":"Thief™","id":11},{"name":"Thief 2","id":12}]
        self.assertEqual(store.match_media(rows,"Thief - Deluxe Edition"),11)
        self.assertIsNone(store.match_media(rows,"Thief 3"))
        self.assertIsNone(store.match_media(rows+[{"name":"Thief","id":3}],"Thief"))

    def test_page(self):
        url="https://cdn.cloudflare.steamstatic.com/steam/apps/11/ss_abc.jpg"
        def read(path):
            if "storesearch" in path: return json.dumps({"items":[{"name":"Thief™","id":11}]})
            if "appdetails" in path: return "{}"
            return '<a href="'+url+'"></a>'
        self.assertEqual(store.lookup_title("Thief",read)["screenshots"],[url])

    def test_catalog(self):
        url="https://images.gog-statics.com/example.jpg"
        gog=SimpleNamespace(_http_json=lambda _:{"products":[{"title":"Thief","screenshots":[url]}]})
        self.assertEqual(media._catalog_images(store,"Thief®",gog._http_json),[url])
        self.assertEqual(media._catalog_images(store,"Thief 2",gog._http_json),[])

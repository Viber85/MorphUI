import unittest
import external_details as media

class Screenshots(unittest.TestCase):
    def test_formatted(self):
        url="https://images-4.gog-statics.com/example_ggvgl.jpg"
        self.assertEqual(media._image({"formatted_images":[{"formatter_name":"ggvgl","image_url":url}]}),url)
    def test_template(self):
        self.assertEqual(media._image({"formatter_template_url":"https://images-4.gog.com/example_{formatter}.png"}),"https://images-4.gog.com/example_ggvgl.png")
    def test_reject(self):
        self.assertIsNone(media._image({"formatted_images":[{"image_url":"https://example.com/image.jpg"}]}))

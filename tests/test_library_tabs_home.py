import unittest
import library_tabs

class HomeVisibilityTests(unittest.TestCase):
    def test_existing_tabs_keep_home_visibility(self):
        rows=library_tabs.defaults()
        for row in rows: row.pop("showOnHome",None)
        self.assertTrue(all(x["showOnHome"] for x in library_tabs.validate(rows)))
    def test_library_only(self):
        rows=library_tabs.defaults()
        rows[0]["showOnHome"]=False
        result=library_tabs.validate(rows)
        self.assertTrue(result[0]["visible"])
        self.assertFalse(result[0]["showOnHome"])
    def test_home_requires_one_visible_tab(self):
        rows=library_tabs.defaults()
        for row in rows: row["showOnHome"]=False
        with self.assertRaises(ValueError): library_tabs.validate(rows)
    def test_invalid_visibility(self):
        rows=library_tabs.defaults()
        rows[0]["showOnHome"]="false"
        with self.assertRaises(ValueError): library_tabs.validate(rows)

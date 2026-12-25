import unittest
from main import _validate_completed

class CompletionSnapshotTests(unittest.TestCase):
    def test_unknown_completion_and_hltb_fields(self):
        row={"key":"steam:42","gameId":42,"source":"steam","title":"Fixture","completed":"","firstPlayed":"2024-01-01","playtime":120,"hltb":60,"hltbExtras":90,"hltbCompletionist":150,"unlocked":1,"total":2}
        self.assertEqual(_validate_completed(row),row)
        self.assertEqual(_validate_completed({**row,"completed":"2024-01-02"})["completed"],"2024-01-02")
        with self.assertRaises(ValueError):
            _validate_completed({**row,"completed":"2023-01-01"})
        with self.assertRaises(ValueError):
            _validate_completed({**row,"hltbExtras":-1})

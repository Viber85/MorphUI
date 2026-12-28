import unittest
import epic_install
class EpicProgress(unittest.TestCase):
    def test_progress(self):
        s={}
        epic_install.parse_progress("= Progress: 25.00% (1/4), Running for 00:01:00, ETA: 00:03:00",s)
        epic_install.parse_progress(" + Download\t- 12.50 MiB/s (raw)",s)
        epic_install.parse_progress(" - Downloaded: 200.00 MiB, Written: 300.00 MiB",s)
        self.assertEqual(s["percent"],25)
        self.assertEqual(s["remaining_seconds"],180)
        self.assertEqual(s["speed_mib"],12.5)
        self.assertEqual(s["received_bytes"],200*1024**2)
        self.assertEqual(s["written_bytes"],200*1024**2)

import datetime,json,sqlite3,tempfile,unittest
from pathlib import Path
from activity_history import import_history,summary

class HistoryTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.home=Path(self.temp.name)
        self.root=self.home/".local/share/Steam"
        self.cfg=self.root/"userdata/123/config"
        self.cfg.mkdir(parents=True)
        (self.root/"config").mkdir()
        (self.root/"logs").mkdir()
        (self.root/"config/loginusers.vdf").write_text('"users" {"76561197960265851" {"AccountName" "fixture"}}')
        self.db=sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("CREATE TABLE sessions (id TEXT PRIMARY KEY,start INTEGER,end INTEGER,payload TEXT)")
        self.now=int(datetime.datetime(2026,12,25,12).timestamp()*1000)
        self.catalog=[{"appId":42,"key":"steam:42","title":"Fixture","source":"steam","native":True,"minutes":100},
                      {"appId":0,"key":"epic:abc","title":"External","source":"epic","minutes":30,"native":False}]
    def run_import(self):
        return import_history(self.db,self.home,"123",self.catalog,lambda x:x,self.now)
    def stamp(self,s):
        return int(datetime.datetime.fromisoformat(s).timestamp())
    def fixture(self):
        a,b=self.stamp("2026-12-24T11:00:00"),self.stamp("2026-12-24T12:00:00")
        self.cfg.joinpath("localconfig.vdf").write_text(
            '"UserLocalConfigStore" {"Software" {"Valve" {"Steam" {"apps" {"42" {"Playtime" "200" "AutoCloud" {"lastlaunch" "%s" "lastexit" "%s"}}}}}}}'%(a,b))
        self.root.joinpath("logs/gameprocess_log.txt").write_text(
            "[2026-12-24 11:00:00] Add 42 to running list\n[2026-12-24 12:00:00] Remove 42 from running list\n"
            "[2026-12-24 13:00:00] Add 42 to running list\n[2026-12-24 13:30:00] Remove 42 from running list\n"
            "[2026-12-24 14:00:00] Add 42 to running list\n")
    def test_import_idempotent_and_no_invented_sessions(self):
        self.fixture()
        result=self.run_import()
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0],2)
        totals={r["key"]:r["ms"] for r in result["lifetime"]}
        self.assertEqual(totals,{"steam:42":12000000,"epic:abc":1800000})
        self.assertEqual(self.run_import(),result)
    def test_shared_logs_skipped_and_cloud_account_scoped(self):
        self.fixture()
        (self.root/"userdata/999").mkdir()
        result=self.run_import()
        self.assertIn("shared",result["history"])
        rows=[json.loads(r[0]) for r in self.db.execute("SELECT payload FROM sessions")]
        self.assertEqual(len(rows),1)
        self.assertEqual(rows[0]["origin"],"steam-cloud")
    def test_existing_recorded_session_sets_import_boundary(self):
        self.fixture()
        a=self.stamp("2026-12-24T12:30:00")*1000
        row={**self.catalog[0],"id":"live","start":a,"end":a+1000,"spans":[[a,a+1000]]}
        self.db.execute("INSERT INTO sessions VALUES(?,?,?,?)",("live",a,a+1000,json.dumps(row)))
        self.run_import()
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0],2)
        self.assertEqual(json.loads(self.db.execute("SELECT payload FROM sessions WHERE id='live'").fetchone()[0]),row)
    def test_no_logs_no_fake_history(self):
        result=self.run_import()
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0],0)
        self.assertEqual(len(result["lifetime"]),2)

    def test_exact_timestamp_milliseconds_survives_refresh(self):
        first=self.stamp("2023-01-02T12:00:00")*1000
        last=self.stamp("2026-12-24T11:00:00")*1000
        self.catalog[0].update(firstPlayed=first,lastPlayed=last)
        row=next(x for x in self.run_import()["lifetime"] if x["key"]=="steam:42")
        self.assertEqual(row["firstPlayed"],first)
        self.catalog[0].pop("firstPlayed")
        self.catalog[0].pop("lastPlayed")
        row=next(x for x in self.run_import()["lifetime"] if x["key"]=="steam:42")
        self.assertEqual(row["firstPlayed"],first)
        self.assertEqual(row["lastPlayed"],last)

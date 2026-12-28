import os
import signal
import threading
import time
import unittest
from types import SimpleNamespace
from unittest.mock import patch, Mock

from main import Plugin, _download_limit, _TransferBudget


class DownloadTests(unittest.IsolatedAsyncioTestCase):
    def test_limit(self):
        for invalid in [True, -3, 0.001, "3", float("nan"), 1001]:
            self.assertEqual(_download_limit({"limit": invalid}, False), 0)
        for rate, expected in [(0, 2), (0.25, 0.25), (2, 2), (50, 2)]:
            config = dict(limit=rate, background=True)
            self.assertEqual(_download_limit(config, True), expected)
            self.assertEqual(_download_limit(config, False), rate)

        for normal, ceiling, expected in [(0, 5, 5), (1, 5, 1), (10, 0.3, 0.3), (10, -1, 2)]:
            config = dict(limit=normal, background=True, gamingLimit=ceiling)
            self.assertEqual(_download_limit(config, True), expected)
            self.assertEqual(_download_limit(config, False), normal)

    def test_limit_counts_elapsed_time_including_holds(self):
        mib = 1024**2
        meter = _TransferBudget(2, 0, 100*mib)
        self.assertEqual(meter.update(1,110*mib),(True,10))
        self.assertEqual(meter.update(5,110*mib),(False,2))
        self.assertEqual(meter.update(6,120*mib)[0],True)
        self.assertEqual(meter.update(10,120*mib),(False,2))
        self.assertEqual(meter.update(11,0),(False,None))

    async def test_limit_uses_network_and_releases_on_unlimited(self):
        for provider in ("epic","gog"):
            p = Plugin()
            proc = Mock(pid=4321)
            proc.poll.return_value=None
            key = ("7","game")
            state = {"status":"downloading","received_bytes":10**8,"written_bytes":0}
            mod = SimpleNamespace(_LOCK=threading.Lock(),_JOBS={key:proc},_STATES={key:state})
            setattr(p,"_"+provider+"_install",mod)
            p._dm=("7",False,False,False,{provider:{"limit":2}},time.monotonic())
            ticks=[]
            async def advance(_):
                ticks.append(state["policy_hold"])
                self.assertEqual(state["limit_mib"],2)
                if len(ticks)==1:
                    state["written_bytes"]+=300*1048576
                elif len(ticks)==2:
                    state["received_bytes"]+=10*1048576
                else:
                    p._dm=("7",False,False,False,{provider:{"limit":0}},time.monotonic())
            with patch("asyncio.sleep",advance), patch("os.killpg") as send:
                await p._download_loop()
            self.assertEqual(ticks,[False,False,True])
            self.assertEqual([x.args[1] for x in send.call_args_list],[signal.SIGSTOP,signal.SIGCONT])
            self.assertNotIn("limit_mib",state)
            self.assertNotIn("measured_mib",state)

    async def test_complete_scoped_and_sanitized(self):
        p = Plugin()
        p._gog_install = SimpleNamespace(_LOCK=threading.Lock(), _JOBS={}, _STATES={
            ("12","7"):dict(status="downloaded", finished_at=1234, location="private"),
            ("23","8"):dict(status="starting")})
        self.assertEqual(await p.download_activity("12", False),[
            dict(store="gog",id="7",status="downloaded",time=1234)])
        with self.assertRaises(ValueError):
            await p.download_activity("x", True)

    async def test_manual_pause_is_not_undone_after_gaming(self):
        p = Plugin()
        job = Mock(pid=1234)
        job.poll.return_value = None
        key = ("7","game")
        for status in ("paused", "downloading"):
            state = {"status":status}
            p._epic_install = SimpleNamespace(_LOCK=threading.Lock(), _JOBS={key:job}, _STATES={key:state})
            p._dm=("7",True,False,False,{"epic":{"pause":True}},time.monotonic())
            async def stop(_):
                p._dm=("7",False,False,False,{},time.monotonic())
            with patch("asyncio.sleep",stop), patch("os.killpg") as send:
                await p._download_loop()
                self.assertEqual([call.args[1] for call in send.call_args_list],
                                 [] if status=="paused" else [signal.SIGSTOP,signal.SIGCONT])
                self.assertFalse(state.get("gaming_pause"))

    async def test_disk_type_is_cached(self):
        p = Plugin()
        with patch("main._disk_label",return_value="microSD") as resolve:
            for _ in range(3):
                self.assertEqual(await p._job_disk("/test"), "microSD")
            resolve.assert_called_once()

    async def test_background_priority_only_for_the_download_group(self):
        p = Plugin()
        proc = Mock(pid=4321)
        proc.poll.return_value = None
        key = ("7","game")
        state = {"status":"downloading"}
        p._gog_install = SimpleNamespace(_LOCK=threading.Lock(), _JOBS={key:proc}, _STATES={key:state})
        p._dm=("7",True,False,False,{"gog":{"background":True}},time.monotonic())
        async def stop(_):
            p._dm=("7",False,False,False,{},time.monotonic())
        with patch("asyncio.sleep",stop), patch("os.getpgid",return_value=4321), patch("os.getpriority",return_value=0), patch("os.setpriority") as priority:
            await p._download_loop()
            priority.assert_called_once_with(os.PRIO_PGRP,4321,10)

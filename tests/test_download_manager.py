import asyncio
import os
import signal
import threading
import time
import unittest
from types import SimpleNamespace
from unittest.mock import patch, Mock

from main import Plugin, _download_limit, _meter, pacing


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

    def test_meter_reports_actual_bytes_not_a_clamped_value(self):
        state={}
        transfer=SimpleNamespace(received=1024,limit=0)
        _meter(state,transfer,2,0)
        transfer.received+=3*1048576
        _meter(state,transfer,2,1)
        self.assertEqual(state["measured_mib"],3)
        _meter(state,transfer,2,2)
        self.assertEqual(state["measured_mib"],0)
        _meter(state,transfer,0,3)
        self.assertEqual(transfer.limit,0)
        self.assertNotIn("limit_mib",state)
        _meter(state,None,2,4)
        self.assertTrue(state["limit_unavailable"])
        self.assertNotIn("limit_mib",state)

    async def test_parallel_streams_share_one_paced_byte_clock(self):
        transfer=pacing.Transfer(2)
        transfer._turn=asyncio.Lock()
        class Sink:
            def write(self,data):pass
            async def drain(self):pass
        async def receive():
            reader=asyncio.StreamReader()
            reader.feed_data(bytes(256*1024))
            reader.feed_eof()
            await transfer._pipe(reader,Sink(),True)
        start=time.monotonic()
        await asyncio.gather(*(receive() for _ in range(4)))
        self.assertGreaterEqual(time.monotonic()-start,.48)
        self.assertEqual(transfer.received,1048576)

    async def test_reject_unauthorized_tunnels_and_preserve_user_proxy(self):
        transfer=pacing.Transfer(2)
        env={"https_proxy":"http://configured.invalid"}
        self.assertFalse(transfer.start(env))
        self.assertEqual(env["https_proxy"],"http://configured.invalid")
        for request in [b"CONNECT example.org:443 HTTP/1.1",b"CONNECT example.org:22 HTTP/1.1",b"GET / HTTP/1.1"]:
            reader=asyncio.StreamReader()
            reader.feed_data(request+b"\r\n\r\n")
            with self.assertRaises(ConnectionError):
                await transfer._handshake(reader)

    async def test_limit_changes_do_not_stop_the_installer(self):
        for provider in ("epic","gog"):
            p=Plugin()
            proc=Mock(pid=4321,pacer=SimpleNamespace(limit=0,received=100))
            proc.poll.return_value=None
            key=("7","game")
            state={"status":"downloading","received_bytes":10**8,"written_bytes":0}
            mod=SimpleNamespace(_LOCK=threading.Lock(),_JOBS={key:proc},_STATES={key:state})
            setattr(p,"_"+provider+"_install",mod)
            p._dm=("7",False,False,False,{provider:{"limit":2}},time.monotonic())
            ticks=[]
            async def advance(_):
                ticks.append(proc.pacer.limit)
                proc.pacer.received+=10*1048576
                state["written_bytes"]+=300*1048576
                p._dm=("7",False,False,False,{provider:{"limit":1 if len(ticks)==1 else 0}},time.monotonic())
            with patch("asyncio.sleep",advance), patch("os.killpg") as send:
                await p._download_loop()
            self.assertEqual(ticks,[2,1])
            send.assert_not_called()
            self.assertEqual(proc.pacer.limit,0)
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

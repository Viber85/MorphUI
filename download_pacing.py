"""Private per-install HTTPS tunnel. TLS stays end to end in the downloader.

The worker and its children share one byte clock. Do not change the host's
network settings, intercept TLS, log URLs or touch Steam downloads.
"""
import asyncio
import base64
import hmac
import ipaddress
import re
import secrets
import socket
import threading
import time

MIB = 1024**2


async def _connect(host):
    addresses = await asyncio.get_running_loop().getaddrinfo(host, 443, type=socket.SOCK_STREAM)
    for family, _, _, _, addr in addresses:
        ip = ipaddress.ip_address(addr[0])
        if not ip.is_global or ip.is_multicast or ip.is_reserved:
            continue
        try:
            # Connect to the checked numeric address, without another DNS lookup.
            return await asyncio.open_connection(str(ip), 443, family=family, limit=32768)
        except OSError:
            continue
    raise ConnectionError("No accessible download endpoint")


class Transfer:
    def __init__(self, limit):
        self.limit = limit
        self.received = 0
        self._next = 0
        self._connections = set()
        self._ready = threading.Event()
        self._closing = threading.Event()
        self._port = None
        self._token = secrets.token_hex(24)
        self._auth = b"Basic " + base64.b64encode(("job:"+self._token).encode())

    def start(self, env):
        # Never replace an explicitly configured upstream proxy.
        if any(env.get(k) for k in ("HTTPS_PROXY","https_proxy","ALL_PROXY","all_proxy")):
            return False
        self._thread = threading.Thread(target=self._run, daemon=True, name="MorphUI pacing")
        self._thread.start()
        self._ready.wait(5)
        if not self._port:
            self.close()
            return False
        url = f"http://job:{self._token}@127.0.0.1:{self._port}"
        env["https_proxy"] = env["HTTPS_PROXY"] = url
        return True

    def close(self):
        self._closing.set()
        if hasattr(self, "_loop") and not self._loop.is_closed():
            try:
                self._loop.call_soon_threadsafe(self._end.set)
            except RuntimeError:
                pass
        self._thread.join(timeout=3)

    def _run(self):
        try:
            asyncio.run(self._serve())
        except OSError:
            pass
        finally:
            self._ready.set()

    async def _serve(self):
        self._end = asyncio.Event()
        self._loop = asyncio.get_running_loop()
        self._turn = asyncio.Lock()
        server = await asyncio.start_server(self._client, "127.0.0.1", 0, limit=8192)
        async with server:
            self._port = server.sockets[0].getsockname()[1]
            self._ready.set()
            if not self._closing.is_set():
                await self._end.wait()
            for task in tuple(self._connections):
                task.cancel()

    async def _handshake(self, reader):
        header = await reader.readuntil(b"\r\n\r\n")
        first, *lines = header.split(b"\r\n")
        match = re.fullmatch(rb"CONNECT ([a-zA-Z0-9._-]{1,253}):443 HTTP/1\.[01]", first)
        auth = [line.partition(b":")[2].strip() for line in lines
                if line.partition(b":")[0].lower()==b"proxy-authorization"]
        if not match or len(auth)!=1 or not hmac.compare_digest(auth[0],self._auth):
            raise ConnectionError("Invalid tunnel")
        return await _connect(match[1].decode("ascii"))

    async def _client(self, reader, writer):
        task = asyncio.current_task()
        if len(self._connections)>=128:
            writer.close()
            return
        self._connections.add(task)
        upstream = None
        pipes = []
        try:
            source, upstream = await asyncio.wait_for(self._handshake(reader), 15)
            writer.write(b"HTTP/1.1 200 Connection established\r\n\r\n")
            await writer.drain()
            pipes = [asyncio.create_task(self._pipe(reader,upstream,False)),
                     asyncio.create_task(self._pipe(source,writer,True))]
            await asyncio.wait(pipes,return_when=asyncio.FIRST_COMPLETED)
        except (OSError,ValueError,asyncio.TimeoutError,asyncio.IncompleteReadError,asyncio.LimitOverrunError):
            pass
        finally:
            for pipe in pipes:
                pipe.cancel()
            writer.close()
            if upstream:
                upstream.close()
            self._connections.discard(task)
            if pipes:
                await asyncio.gather(*pipes,return_exceptions=True)

    async def _pipe(self, reader, writer, inbound):
        while True:
            rate = self.limit*MIB if inbound else 0
            # One small quantum per connection per turn, no idle credit.
            size = max(1024,min(131072,int(rate/100))) if rate else 131072
            data = await reader.read(size)
            if not data:
                return
            if not inbound:
                writer.write(data)
                await writer.drain()
                continue
            # A large read may have started before the user lowered the cap.
            # Re-slice it at the current rate so no connection monopolizes it.
            rest = memoryview(data)
            while rest:
                async with self._turn:
                    rate = self.limit*MIB
                    if rate:
                        size = max(1024,min(131072,int(rate/100)))
                        now = time.monotonic()
                        delay = self._next-now
                        if delay>0:
                            await asyncio.sleep(delay)
                        # Keep the byte clock across brief scheduler delays.
                        # Discard idle time instead of banking a future burst.
                        if now-self._next > 0.04:
                            self._next = now
                        self._next += min(len(rest),size)/rate
                    else:
                        size = len(rest)
                        self._next = 0
                    self.received += min(len(rest),size)
                    writer.write(rest[:size])
                    rest = rest[size:]
                await writer.drain()

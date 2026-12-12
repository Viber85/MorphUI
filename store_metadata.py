import html
import json
import re
import threading
import time
import urllib.request
from urllib.parse import urlparse
_cache = {}
_lock = threading.Lock()
def parse(data, appid):
    entry = data.get(str(appid), {})
    if not entry.get("success") or not isinstance(entry.get("data"), dict):
        return {}
    game = entry["data"]
    desc = html.unescape(re.sub(r"<[^>]*>", " ", str(game.get("short_description") or ""))).strip()[:1300]
    images = []
    for item in game.get("screenshots") or []:
        if not isinstance(item, dict):
            continue
        url = item.get("path_full")
        if not isinstance(url, str):
            continue
        parsed = urlparse(url)
        if parsed.scheme == "https" and parsed.hostname and (parsed.hostname.endswith(".steamstatic.com") or parsed.hostname.endswith(".akamaihd.net")):
            images.append(url)
    return {"description": desc, "screenshots": list(dict.fromkeys(images))[:12]}
def lookup(appid):
    if type(appid) is not int or not 0 < appid < 2**31:
        return {}
    with _lock:
        item = _cache.get(appid)
        if item and time.monotonic() - item[0] < 3600:
            return item[1]
    try:
        req = urllib.request.Request("https://store.steampowered.com/api/appdetails?appids=" + str(appid) + "&l=english", headers={"User-Agent":"MorphUI/0.1"})
        with urllib.request.urlopen(req, timeout=8) as response:
            payload = response.read(1500001)
        if len(payload)>1500000:
            return {}
        result = parse(json.loads(payload), appid)
    except (OSError, ValueError, TypeError, AttributeError):
        return {}
    with _lock:
        if len(_cache)>=128:
            _cache.pop(next(iter(_cache)))
        _cache[appid] = (time.monotonic(), result)
    return result

try:
    from html import unescape
except ImportError:
    def unescape(text):
        for entity, char in (("&nbsp;", " "), ("&quot;", '"'), ("&#39;", "'"),
                             ("&lt;", "<"), ("&gt;", ">"), ("&amp;", "&")):
            text = text.replace(entity, char)
        return text
import logging
import json
import re
import threading
import time
import urllib.request
import subprocess
import os
from urllib.parse import urlparse
_cache = {}
_lock = threading.Lock()
_STORAGE_ROW = re.compile(
    r"(?:^|[\n;])\s*(?:storage|hard\s+drive|disk\s+space|hard\s+disk\s+space)"
    r"\s*:?\s*(.{0,110})", re.I)
_AMOUNT = re.compile(
    r"\b(\d{1,5}(?:[.,]\d{1,2})?)\s*(TiB|GiB|MiB|TB|GB|MB)\b", re.I)
_TAGS = re.compile(r"<[^>]{0,500}>")


def parse_required_gb(requirements):
    """Read the labeled minimum Storage row only, never RAM, VRAM or disk art.

    Store values are requirements, not verified installed bytes. Return GB
    with decimal units in the source as an estimate for display.
    """
    if not isinstance(requirements, str) or len(requirements) > 80_000:
        return None
    text = unescape(requirements)
    text = re.sub(r"(?i)<\s*br\s*/?\s*>|</(?:li|p|div|ul)>", "\n", text)
    text = _TAGS.sub(" ", text).replace("\xa0", " ")
    for line in text.splitlines():
        match = _STORAGE_ROW.search(line)
        if not match:
            continue
        found = _AMOUNT.search(match.group(1))
        if not found:
            continue
        try:
            number = float(found.group(1).replace(",", "."))
        except ValueError:
            continue
        unit = found.group(2).upper()
        factor = {"MB": .001, "MIB": 1024**2 / 1_000_000_000,
                  "GB": 1, "GIB": 1024**3 / 1_000_000_000,
                  "TB": 1000, "TIB": 1024**4 / 1_000_000_000}[unit]
        value = number * factor
        if .05 <= value <= 3000:
            return round(value, 2)
    return None


def parse_store_response(payload, appid):
    """Return conservative estimate, preserving platform and requirement type."""
    if not isinstance(payload, dict):
        return None
    item = payload.get(str(appid))
    if not isinstance(item, dict) or item.get("success") is not True:
        return None
    data = item.get("data")
    if not isinstance(data, dict):
        return None
    # On SteamOS Windows build via Proton is the primary relevant estimate.
    for platform in ("pc", "linux"):
        req = data.get(platform + "_requirements")
        if not isinstance(req, dict):
            continue
        for category in ("minimum", "recommended"):
            gb = parse_required_gb(req.get(category))
            if gb is not None:
                name = data.get("name")
                title = name.strip() if isinstance(name, str) else ""
                return {"status": "estimated", "estimated_gb": gb,
                        "platform": platform, "requirement": category,
                        "source": "steam_store",
                        "steam_title": title[:180] if 0 < len(title) <= 200 else ""}
    return None


def clean(value):
    if not isinstance(value, str):
        return ""
    return " ".join(unescape(re.sub(r"<[^>]*>", " ", value)).split())[:1300]


def screenshot(url):
    if not isinstance(url, str):
        return False
    try:
        p = urlparse(url)
        return p.scheme == "https" and p.hostname and p.hostname.endswith(
            (".steamstatic.com", ".akamaihd.net", ".steamusercontent.com"))
    except ValueError:
        return False


def parse(data, appid):
    entry = data.get(str(appid)) if isinstance(data, dict) else None
    if not isinstance(entry, dict) or entry.get("success") is not True:
        return {}
    game = entry.get("data")
    if not isinstance(game, dict) or game.get("steam_appid", appid) != appid:
        return {}
    desc = clean(game.get("short_description")) or clean(game.get("about_the_game"))
    images = []
    for item in game.get("screenshots") or []:
        if isinstance(item, dict):
            for key in ("path_full", "path_thumbnail"):
                url = item.get(key)
                if screenshot(url):
                    images.append(url)
                    break
    result = {"description": desc, "screenshots": list(dict.fromkeys(images))[:12]}
    size = parse_store_response(data, appid)
    if size:
        result["estimated_gb"] = size["estimated_gb"]
    return result


def page_parser(appid):
    # Some bundled Python runtimes omit the HTML parser.
    from html.parser import HTMLParser

    class StorePage(HTMLParser):
        def __init__(self, appid):
            super().__init__()
            self.appid = appid
            self.description = ""
            self.images = []

        def handle_starttag(self, tag, attrs):
            fields = dict(attrs)
            if tag == "meta" and fields.get("property") == "og:description":
                self.description = clean(fields.get("content"))
            if tag in ("a", "img"):
                for key in ("data-screenshot", "href", "src"):
                    url = fields.get(key)
                    if screenshot(url) and re.search(
                        rf"/apps/{self.appid}/(?:[^/]+/)*ss_[^/]+[.](jpg|png|webp)$",
                        urlparse(url).path, re.I):
                        self.images.append(url)
                        break
    return StorePage(appid)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "MorphUI/0.1 (public Steam metadata)"})
    with urllib.request.urlopen(req, timeout=6) as response:
        payload = response.read(3000001)
    if len(payload) > 3000000:
        raise ValueError("Steam response too large")
    return payload.decode("utf-8")


def lookup(appid):
    if type(appid) is not int or not 0 < appid < 2**31:
        return {}
    with _lock:
        item = _cache.get(appid)
        if item and time.monotonic() < item[0]:
            return item[1]
    result = {}
    retry = True
    try:
        raw = fetch(f"https://store.steampowered.com/api/appdetails?appids={appid}&l=english")
        result = parse(json.loads(raw), appid)
    except (OSError, ValueError, TypeError) as exc:
        retry = getattr(exc, "code", None) != 429
        if not retry:
            result["error"] = "HTTP 429"
        logging.getLogger("MorphUI").warning("Steam metadata %s: %s", appid, exc)
    if retry and (not result.get("description") or not result.get("screenshots")):
        try:
            page = page_parser(appid)
            page.feed(fetch(f"https://store.steampowered.com/app/{appid}/?l=english"))
            if not result.get("description") and page.description:
                result["description"] = page.description
            if not result.get("screenshots") and page.images:
                result["screenshots"] = list(dict.fromkeys(page.images))[:12]
        except (ImportError, OSError, ValueError) as exc:
            logging.getLogger("MorphUI").warning("Steam page %s: %s", appid, exc)
    ttl = 3600 if result.get("description") and result.get("screenshots") else 120
    with _lock:
        if len(_cache) >= 128:
            _cache.pop(next(iter(_cache)))
        _cache[appid] = (time.monotonic() + ttl, result)
    return result


def lookup_title(title, transport=None):
    import unicodedata
    from urllib.parse import urlencode
    def norm(value):
        return "".join(c for c in unicodedata.normalize("NFKC", value).casefold() if c.isalnum())
    if not isinstance(title, str) or not 2 <= len(title) <= 180:
        return {}
    try:
        read=transport or fetch
        data=json.loads(read("https://store.steampowered.com/api/storesearch/?"+urlencode({"term":title,"l":"english","cc":"us"})))
        matches=[row for row in data.get("items",[]) if isinstance(row,dict) and isinstance(row.get("name"),str) and norm(row["name"])==norm(title) and type(row.get("id")) is int and row.get("type","app") in ("app",None)]
        if len({row["id"] for row in matches})!=1: return {}
        appid=matches[0]["id"]
        result=lookup(appid) if transport is None else parse(json.loads(read(f"https://store.steampowered.com/api/appdetails?appids={appid}&l=english")),appid)
        return {**result,"steam_appid":appid}
    except (OSError,ValueError,TypeError,AttributeError,subprocess.SubprocessError) as exc:
        logging.getLogger("MorphUI").warning("Steam title metadata: %s",str(exc)[:240])
        return {}

def system_curl(url):
    parsed=urlparse(url)
    if parsed.scheme!="https" or parsed.netloc!="store.steampowered.com" or parsed.path not in ("/api/storesearch/","/api/appdetails"):
        raise ValueError("Invalid public Steam API URL")
    env={k:v for k,v in os.environ.items() if k not in ("LD_LIBRARY_PATH","LD_PRELOAD","SSL_CERT_FILE","SSL_CERT_DIR","CURL_CA_BUNDLE","PYTHONHOME","PYTHONPATH")}
    proc=subprocess.run(["/usr/bin/curl","-q","--fail","--silent","--show-error","--max-time","15","--max-filesize","3000000","--proto","=https",url],capture_output=True,timeout=18,env=env)
    if proc.returncode:
        raise ValueError("curl exit "+str(proc.returncode)+": "+proc.stderr.decode("utf-8",errors="replace")[:200])
    if len(proc.stdout)>3000000: raise ValueError("Steam response too large")
    return proc.stdout.decode("utf-8")

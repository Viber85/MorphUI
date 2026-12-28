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
    raw_genres = game.get("genres")
    genres = list(dict.fromkeys(clean(x.get("description")) for x in (raw_genres if isinstance(raw_genres, list) else []) if isinstance(x, dict) and clean(x.get("description"))))[:15]
    if genres:
        result["genres"] = genres
    if isinstance(game.get("type"), str):
        result["kind"] = game["type"][:30]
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
            self.tags = []
            self._tag_text = None

        def handle_starttag(self, tag, attrs):
            fields = dict(attrs)
            if tag == "a" and "app_tag" in str(fields.get("class", "")).split():
                self._tag_text = ""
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
        def handle_data(self, data):
            if self._tag_text is not None:
                self._tag_text += data[:200]

        def handle_endtag(self, tag):
            if tag == "a" and self._tag_text is not None:
                label = clean(self._tag_text)
                if label and label not in ("+", "-") and len(label) <= 80 and not label.isdigit() and label not in self.tags and len(self.tags) < 30:
                    self.tags.append(label)
                self._tag_text = None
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
            if page.tags: result["storeTags"] = page.tags
        except (ImportError, OSError, ValueError) as exc:
            logging.getLogger("MorphUI").warning("Steam page %s: %s", appid, exc)
    ttl = 3600 if result.get("description") and result.get("screenshots") else 120
    with _lock:
        if len(_cache) >= 128:
            _cache.pop(next(iter(_cache)))
        _cache[appid] = (time.monotonic() + ttl, result)
    return result


def clean_title(title):
    return re.sub(r"[™®©]", "", unescape(title)).strip()

def base_title(title):
    return re.sub(r"(?i)[\s:–—-]+[(]?(?:(?:digital\s+)?(?:deluxe|standard|ultimate|complete|gold|premium|game of the year|goty|definitive|enhanced|special)\s+edition|goty|epic games store)[)]?$", "", clean_title(title)).strip()

def media_key(title):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFKD",clean_title(title)).casefold() if c.isalnum())

def match_media(rows,title):
    for transform in (clean_title,base_title):
        key=media_key(transform(title))
        if not key: continue
        ids={row["id"] for row in rows if isinstance(row,dict) and isinstance(row.get("name"),str)
             and type(row.get("id")) is int and 0<row["id"]<2**31 and row.get("type","app") in ("app",None)
             and media_key(transform(row["name"]))==key}
        if ids: return next(iter(ids)) if len(ids)==1 else None
    return None

def lookup_title(title, transport=None):
    from urllib.parse import urlencode
    if not isinstance(title,str) or not 2<=len(title)<=180: return {}
    def read(url):
        if transport:
            try: return transport(url)
            except (OSError,ValueError,subprocess.SubprocessError) as exc:
                if "429" in str(exc): raise
        return fetch(url)
    try:
        for term in dict.fromkeys((clean_title(title),base_title(title))):
            if len(term)<2: continue
            data=json.loads(read("https://store.steampowered.com/api/storesearch/?"+urlencode({"term":term,"l":"english","cc":"us"})))
            appid=match_media(data.get("items") or [],title)
            if appid: break
        else: return {}
        if transport is None: return {**lookup(appid),"steam_appid":appid}
        result={}
        try:
            result=parse(json.loads(read(f"https://store.steampowered.com/api/appdetails?appids={appid}&l=english")),appid)
        except (OSError,ValueError,subprocess.SubprocessError) as exc:
            if "429" in str(exc): raise
        if not result.get("screenshots"):
            try:
                page=page_parser(appid)
                page.feed(read(f"https://store.steampowered.com/app/{appid}/?l=english"))
                if page.images: result["screenshots"]=list(dict.fromkeys(page.images))[:12]
                if not result.get("description"): result["description"]=page.description
                if page.tags: result["storeTags"]=page.tags
            except (ImportError,OSError,ValueError,subprocess.SubprocessError): pass
        return {**result,"steam_appid":appid}
    except (OSError,ValueError,TypeError,AttributeError,subprocess.SubprocessError) as exc:
        logging.getLogger("MorphUI").warning("Steam title metadata: %s",str(exc)[:240])
        return {"error": "HTTP 429"} if getattr(exc, "code", None) == 429 or "429" in str(exc) else {}

def system_curl(url):
    parsed=urlparse(url)
    if parsed.scheme!="https" or parsed.netloc!="store.steampowered.com" or not (parsed.path in ("/api/storesearch/","/api/appdetails") or re.fullmatch(r"/app/[0-9]{1,10}/",parsed.path)):
        raise ValueError("Invalid public Steam API URL")
    env={k:v for k,v in os.environ.items() if k not in ("LD_LIBRARY_PATH","LD_PRELOAD","SSL_CERT_FILE","SSL_CERT_DIR","CURL_CA_BUNDLE","PYTHONHOME","PYTHONPATH")}
    proc=subprocess.run(["/usr/bin/curl","-q","--fail","--silent","--show-error","--max-time","6","--max-filesize","3000000","--proto","=https",url],capture_output=True,timeout=18,env=env)
    if proc.returncode:
        raise ValueError("curl exit "+str(proc.returncode)+": "+proc.stderr.decode("utf-8",errors="replace")[:200])
    if len(proc.stdout)>3000000: raise ValueError("Steam response too large")
    return proc.stdout.decode("utf-8")

# Infer themes only from actual public store descriptions.
_RECOMMEND_THEMES = {
    "Cyberpunk": r"\bcyberpunk\b", "Stealth": r"\bstealth\b", "Open world": r"\bopen[- ]world\b",
    "Immersive sim": r"\bimmersive sim\b", "Role-playing": r"\b(?:role[- ]playing|rpg)\b",
    "Action RPG": r"\baction[- ]rpg\b", "Dark fantasy": r"\bdark fantasy\b", "Horror": r"\bhorror\b",
    "Survival": r"\bsurvival\b", "Soulslike": r"\bsouls[- ]like\b", "Roguelike": r"\brogue[- ]like\b",
    "Roguelite": r"\brogue[- ]lite\b", "Turn-based": r"\bturn[- ]based\b", "Tactical": r"\btactical\b",
    "Puzzle": r"\bpuzzles?\b", "Platformer": r"\bplatformer\b", "Co-op": r"\b(?:co[- ]op|cooperative)\b",
    "Shooter": r"\bshooter\b", "First person": r"\bfirst[- ]person\b", "Third person": r"\bthird[- ]person\b",
    "Story rich": r"\b(?:story[- ]driven|narrative[- ]driven)\b", "Fantasy": r"\bfantasy\b",
    "Sci-fi": r"\b(?:sci[- ]fi|science fiction)\b", "Detective": r"\bdetective\b", "Strategy": r"\bstrategy\b",
    "Exploration": r"\bexplor(?:ation|e)\b", "Metroidvania": r"\bmetroidvania\b", "Racing": r"\bracing\b",
}
def recommendation_features(data):
    if not isinstance(data, dict): return {}
    description = data.get("description", "")
    tags = [label for label, pattern in _RECOMMEND_THEMES.items() if isinstance(description, str) and re.search(pattern, description, re.I)]
    result = {"genres": data.get("genres", []), "tags": tags}
    if data.get("storeTags"): result["storeTags"] = data["storeTags"]
    if data.get("kind"): result["kind"] = data["kind"]
    if data.get("error"): result["error"] = data["error"]
    return result

def _recommend_fetch(url):
    # Decky Python may have a different TLS environment from the host.
    try:
        return fetch(url)
    except (OSError, ValueError) as exc:
        if getattr(exc, "code", None) == 429 or "429" in str(exc):
            raise
        return system_curl(url)


def recommendation_metadata(appid, title):
    if type(appid) is int and 0 < appid < 2**31:
        data = lookup(appid)
        if not data.get("genres") and data.get("error") != "HTTP 429":
            try:
                # The native host curl fallback is already constrained to
                # public Steam endpoints; no user account data is sent.
                fallback = parse(json.loads(_recommend_fetch(f"https://store.steampowered.com/api/appdetails?appids={appid}&l=english")), appid)
                data = {**data, **{k: v for k,v in fallback.items() if v}}
            except (OSError, ValueError, subprocess.SubprocessError) as exc:
                if getattr(exc, "code", None) == 429 or "429" in str(exc):
                    data["error"] = "HTTP 429"
    else:
        if not isinstance(title, str) or not 2 <= len(title) <= 180 or re.search(r"[\\/]|\.(?:exe|appimage)$", title, re.I): return {}
        data = lookup_title(title, transport=system_curl)
        appid = data.get("steam_appid")
    if type(appid) is int and 0 < appid < 2**31 and not data.get("storeTags") and data.get("error") != "HTTP 429":
        try:
            page = page_parser(appid)
            page.feed(_recommend_fetch(f"https://store.steampowered.com/app/{appid}/?l=english"))
            if page.tags: data["storeTags"] = page.tags
            if not data.get("description"): data["description"] = page.description
        except (ImportError, OSError, ValueError, subprocess.SubprocessError) as exc:
            if getattr(exc, "code", None) == 429 or "429" in str(exc): data["error"] = "HTTP 429"
    return recommendation_features(data)

def _catalog_labels(value):
    if not isinstance(value, list):
        return []
    labels = []
    for item in value:
        raw = item if isinstance(item, str) else next((item.get(key) for key in ("name", "title", "description", "label") if isinstance(item.get(key), str)), "") if isinstance(item, dict) else ""
        label = clean(raw)
        if label and not label.isdigit() and len(label) <= 80 and label not in labels:
            labels.append(label)
    return labels[:30]


def catalog_recommendation_features(row):
    """Provider catalog labels and public descriptions, never play history."""
    if not isinstance(row, dict):
        return {}
    meta = row.get("metadata") if isinstance(row.get("metadata"), dict) else {}
    description = meta.get("longDescription") or meta.get("description") or row.get("description") or ""
    if isinstance(description, dict):
        description = description.get("lead") or description.get("full") or ""
    genres = list(dict.fromkeys(_catalog_labels(row.get("genres")) + _catalog_labels(meta.get("genres"))))
    tags = list(dict.fromkeys(_catalog_labels(row.get("tags")) + _catalog_labels(meta.get("tags"))))
    data = recommendation_features({"description": clean(description), "genres": genres})
    data["tags"] = list(dict.fromkeys(tags + data.get("tags", [])))[:30]
    return data


def merge_recommendation_features(primary, additional):
    result = dict(primary or {})
    for field in ("genres", "tags", "storeTags"):
        result[field] = list(dict.fromkeys(_catalog_labels(result.get(field)) + _catalog_labels((additional or {}).get(field))))[:30]
    return result


def provider_recommendation_features(provider, product, row, primary, read=fetch):
    """Combine the owned provider catalog with a verified public GOG product."""
    result = merge_recommendation_features(primary, catalog_recommendation_features(row))
    if provider != "gog" or not isinstance(product, str) or not re.fullmatch(r"[0-9]{1,14}", product):
        return result
    if result.get("genres") and result.get("tags"):
        return result
    try:
        # Fixed origin and digits-only ID; no account or credential leaves Decky.
        product_data = json.loads(read("https://api.gog.com/products/" + product + "?locale=en-US&expand=description"))
        if isinstance(product_data, dict) and str(product_data.get("id")) == product:
            result = merge_recommendation_features(result, catalog_recommendation_features(product_data))
    except (OSError, ValueError, TypeError):
        pass
    return result

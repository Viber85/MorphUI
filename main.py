import asyncio
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import logging
import urllib.request
import urllib.error
import re

BASE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("morphui_updates", BASE / "updates.py")
updates = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updates)
log = logging.getLogger("MorphUI")

def settings_path():
    root = os.environ.get("DECKY_PLUGIN_SETTINGS_DIR")
    if not root:
        raise RuntimeError("Decky settings directory unavailable")
    return Path(root) / "settings.json"

def read_settings():
    path = settings_path()
    try:
        data = json.loads(path.read_text())
    except FileNotFoundError:
        # A first installation has no preference. A missing mount is transient.
        if not path.parent.is_dir() and path.parent.parent.is_dir():
            path.parent.mkdir(exist_ok=True)
        if not path.parent.is_dir():
            raise RuntimeError("Decky settings directory not ready")
        return {"missing": True}
    if not isinstance(data, dict) or type(data.get("enabled")) is not bool:
        raise ValueError("Invalid MorphUI Home setting")
    return {"enabled": data["enabled"]}

def bundled(name):
    module_spec = importlib.util.spec_from_file_location("morphui_" + name, BASE / (name + ".py"))
    module = importlib.util.module_from_spec(module_spec)
    module_spec.loader.exec_module(module)
    return module

hltb = bundled("hltb")
protondb = bundled("protondb")
system_status = bundled("system_status")
# Optional Store dependencies must never prevent Decky from starting the plugin.
_store = None

def lookup_store(appid):
    global _store
    if _store is None:
        try:
            _store = bundled("store_metadata")
        except Exception:
            log.exception("Store metadata unavailable, keeping Home and settings active")
            return {}
    try:
        return _store.lookup(appid)
    except Exception:
        log.exception("Store lookup failed for %s", appid)
        return {}

cache_root = Path(os.environ.get("DECKY_PLUGIN_RUNTIME_DIR") or os.environ.get("DECKY_PLUGIN_SETTINGS_DIR") or str(BASE))
hltb_service = hltb.HltbService(cache_root / "hltb.json")
proton_service = protondb.ProtonDBService(cache_root / "proton.json")

def sgdb_path():
    return settings_path().with_name("steamgriddb.key")

def sgdb_status():
    try:
        return {"configured": bool(sgdb_path().read_text().strip())}
    except FileNotFoundError:
        return {"configured": False}

def sgdb_verify(key):
    if not isinstance(key, str) or not re.fullmatch(r"[A-Za-z0-9]{32}", key):
        return {"ok": False, "error": "Enter a valid 32-character API key."}
    request = urllib.request.Request(
        "https://www.steamgriddb.com/api/v2/search/autocomplete/Half-Life",
        headers={"Authorization": "Bearer " + key, "User-Agent": "MorphUI/0.1.34"})
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            result = json.loads(response.read(256 * 1024))
        if result.get("success") is not True:
            return {"ok": False, "error": "SteamGridDB did not confirm the connection."}
    except urllib.error.HTTPError as error:
        return {"ok": False, "error": "Invalid API key." if error.code in (401, 403) else "SteamGridDB HTTP " + str(error.code)}
    except Exception:
        return {"ok": False, "error": "Could not reach SteamGridDB."}
    return {"ok": True}

def sgdb_save(key):
    result = sgdb_verify(key)
    if not result["ok"]:
        return result
    path = sgdb_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".sgdb-")
    try:
        with os.fdopen(fd, "w") as file:
            file.write(key)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)
    return {"ok": True}

class Plugin:
    async def get_sgdb_status(self):
        return await asyncio.to_thread(sgdb_status)

    async def connect_sgdb(self, key):
        return await asyncio.to_thread(sgdb_save, key.strip() if isinstance(key, str) else key)

    async def disconnect_sgdb(self):
        await asyncio.to_thread(lambda: sgdb_path().unlink(missing_ok=True))
        return {"ok": True}

    async def get_system_status(self):
        return await asyncio.to_thread(system_status.get_system_status)

    async def hltb_cached_bulk(self, games):
        return await asyncio.to_thread(hltb_service.cached_bulk, games)

    async def get_hltb(self, appid, title):
        return await asyncio.to_thread(hltb_service.lookup, appid, title)

    async def get_proton(self, appid):
        return await asyncio.to_thread(proton_service.get, appid)

    async def get_store_metadata(self, appid):
        return await asyncio.to_thread(lookup_store, appid)

    async def get_settings(self):
        return read_settings()

    async def set_enabled(self, enabled):
        if type(enabled) is not bool:
            return False
        path = settings_path()
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".morphui-")
        try:
            with os.fdopen(fd, "w") as file:
                json.dump({"enabled": enabled}, file)
            os.replace(tmp, path)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        return True

    async def get_installed_version(self):
        return {"version": updates.installed_version(BASE / "package.json")}

    async def check_updates(self):
        try:
            return {"ok": True, **await asyncio.to_thread(updates.check_github_update, BASE / "package.json")}
        except Exception as exc:
            log.warning("Update check failed: %s", exc)
            return {"ok": False, "available": False, "latest": None, "error": str(exc)}

    async def validate_github_releases(self, raw):
        try:
            return {"ok": True, **updates.validate_github_feed(BASE / "package.json", raw)}
        except Exception as exc:
            return {"ok": False, "available": False, "latest": None, "error": str(exc)}

    async def _main(self):
        log.info("MorphUI started")

    async def _unload(self):
        log.info("MorphUI unloaded")

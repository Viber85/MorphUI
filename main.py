import asyncio
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import logging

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
    try:
        data = json.loads(settings_path().read_text())
        return {"enabled": data.get("enabled") is True}
    except (OSError, ValueError, RuntimeError, AttributeError):
        return {"enabled": False}

class Plugin:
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

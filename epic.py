"""Independent Legendary-backed Epic account, isolated per Steam user."""
import json
import os
import pathlib
import re
import shutil
import subprocess
import threading
import time

class EpicError(Exception):
    pass
GogError = EpicError
_LOCK = threading.RLock()

def _account(value):
    if not isinstance(value, str) or not re.fullmatch(r"[1-9][0-9]{0,11}", value):
        raise EpicError("Steam account unavailable.")
    return value

def login_url():
    return "https://legendary.gl/epiclogin"

def authorization_code(value):
    value = value.strip()
    if value.startswith("{"):
        try:
            value = json.loads(value).get("authorizationCode", "")
        except (ValueError, AttributeError):
            raise EpicError("Paste the Epic authorizationCode or JSON response.")
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]{12,1024}", value):
        raise EpicError("Invalid Epic authorization code.")
    return value

def _folder(account):
    root = os.environ.get("DECKY_PLUGIN_SETTINGS_DIR")
    if not root:
        raise EpicError("Decky settings directory unavailable.")
    folder = pathlib.Path(root) / "epic_accounts" / _account(account)
    folder.mkdir(parents=True, mode=0o700, exist_ok=True)
    if folder.is_symlink():
        raise EpicError("Unsafe Epic settings path.")
    folder.chmod(0o700)
    return folder

def _binary():
    bundled = pathlib.Path(__file__).parent / "bin" / "legendary"
    return str(bundled) if bundled.is_file() and os.access(bundled, os.X_OK) else shutil.which("legendary")

def _read(path):
    try:
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return None

def _run(account, args, timeout=180, stdin=None):
    binary = _binary()
    if not binary:
        raise EpicError("Legendary is not available on this device.")
    env = dict(os.environ, LEGENDARY_CONFIG_PATH=str(_folder(account)), PYTHONUNBUFFERED="1", BROWSER="/bin/false")
    try:
        result = subprocess.run([binary, *args], input=stdin, text=True, capture_output=True,
                                timeout=timeout, env=env, umask=0o077)
    except (OSError, subprocess.TimeoutExpired):
        raise EpicError("Legendary could not complete the request.") from None
    if result.returncode:
        raise EpicError("Legendary request failed. Check your connection or sign in again.")
    return result.stdout

def status(account):
    try:
        folder = _folder(account)
        user = _read(folder / "user.json")
        cache = _read(folder / "morph-library.json")
        cache = cache if isinstance(cache, dict) else {}
        connected = isinstance(user, dict) and bool(user.get("refresh_token"))
        return {"ok": True, "connected": connected, "username": user.get("displayName", "") if connected else "",
                "count": len(cache.get("games", [])), "synced_at": cache.get("synced_at"),
                "login_url": login_url(), "available": bool(_binary())}
    except (EpicError, OSError):
        return {"ok": False, "connected": False, "reason": "Epic settings unavailable."}

def connect(account, value):
    with _LOCK:
        try:
            code = authorization_code(value)
            # Interactive input avoids putting the one-use code in process arguments.
            _run(account, ["auth", "--disable-webview"], stdin=code + "\n")
            if not status(account).get("connected"):
                raise EpicError("Epic rejected the code. Sign in again for a fresh code.")
            return {"ok": True, "connected": True, "count": 0}
        except (EpicError, OSError) as exc:
            return {"ok": False, "reason": str(exc) if isinstance(exc, EpicError) else "Epic settings unavailable."}

def sync(account):
    with _LOCK:
        try:
            if not status(account).get("connected"):
                raise EpicError("Connect Epic first.")
            games = json.loads(_run(account, ["list-games", "--json"], timeout=900))
            if not isinstance(games, list):
                raise EpicError("Invalid Epic library response.")
            folder = _folder(account)
            tmp = folder / "morph-library.tmp"
            with tmp.open("w") as stream:
                os.chmod(tmp, 0o600)
                json.dump({"games": games, "synced_at": int(time.time())}, stream)
            os.replace(tmp, folder / "morph-library.json")
            return {"ok": True, "count": len(games)}
        except (EpicError, OSError, ValueError) as exc:
            return {"ok": False, "reason": str(exc) if isinstance(exc, EpicError) else "Epic library synchronization failed."}

def disconnect(account):
    with _LOCK:
        try:
            folder = _folder(account)
            for name in ("user.json", "morph-library.json", "morph-library.tmp"):
                (folder / name).unlink(missing_ok=True)
            return {"ok": True}
        except (EpicError, OSError):
            return {"ok": False, "reason": "Could not delete Epic credentials."}


def library(account):
    with _LOCK:
        if not status(account).get("connected"):
            return {"ok": False, "games": []}
        cache = _read(_folder(account) / "morph-library.json")
        rows = cache.get("games", []) if isinstance(cache, dict) else []
        return {"ok": True, "games": rows if isinstance(rows, list) else []}

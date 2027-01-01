"""Portable, bounded MorphUI backups. Never archive authentication or executable files.

Archive entries are data, not extraction paths. Every restored file is mapped
from a fixed allowlist or a verified, account-specific installation record.
"""
import base64
import contextlib
import hashlib
import io
import json
import os
import re
import secrets
import sqlite3
import stat
import time
import zipfile
from pathlib import Path
from datetime import datetime, timezone

CATEGORIES = ("appearance", "library", "completed", "activity", "recommendations", "artwork", "setup", "downloads")
FORMAT = 1  # legacy inline artwork
STREAM_FORMAT = 2
MAX_ART_BYTES = 16 * 1024**3
MAX_ART_FILE = 128 * 1024**2
MAX_ART_FILES = 24000
CHUNK = 1024**2
MAX_BYTES = 64 * 1024 * 1024
MAX_ZIP = MAX_ART_BYTES + MAX_BYTES + 32 * 1024**2
MAX_MANIFEST = 8 * 1024**2
MAX_LOCAL = 6 * 1024 * 1024
MAX_FILES = 10000
ACCOUNT = re.compile(r"[1-9][0-9]{0,9}")
PRODUCT = re.compile(r"[A-Za-z0-9_-]{1,128}")
GRID_NAME = re.compile(r"[0-9]{1,20}(?:p|_hero|_logo|_icon)?\.(?:png|jpe?g|webp|ico)",re.I)
BACKUP_NAME = re.compile(r"MorphUI-(?:backup|auto|before-restore)-[0-9T-Z-]+-[a-f0-9]{8}\.zip")
TOOLS = re.compile(r"[A-Za-z0-9_.-]{1,100}")
PROFILES = {"auto", "dx", "off", "wined3d", "vcrun2022", "d3dcompiler_47", "xact", "xinput"}

def encoded(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode("utf-8")

def digest(value):
    return hashlib.sha256(value).hexdigest()

def validate_account(account):
    if not isinstance(account, str) or not ACCOUNT.fullmatch(account):
        raise ValueError("Steam account unavailable")
    return account

def validate_categories(values):
    if not isinstance(values, list) or not values or len(set(values)) != len(values) or any(v not in CATEGORIES for v in values):
        raise ValueError("Select backup categories")
    return [v for v in CATEGORIES if v in values]

def local_category(key, account):
    if not isinstance(key, str) or len(key) > 400:
        return None
    a = re.escape(account)
    if key in ("morphui.recommendation.metadata.v2", "morphui.recommendation.metadata.v3", "morphui.recommendation.hidden."+account):
        return "recommendations"
    if key == "morph.downloads."+account:
        return "downloads"
    if key == "morph.library.sort."+account:
        return "library"
    if key in ("morph.activity.filter."+account, "morph.activity.outbox."+account) or re.fullmatch(r"morph\.play\."+a+r"\.(?:gog|epic|shortcut)\.[A-Za-z0-9_.-]{1,160}", key):
        return "activity"
    if re.fullmatch(r"morph\.shortcut\."+a+r"\.[0-9]{1,10}",key):
        return "setup"
    if re.fullmatch(r"morph\.ribbon\.crop\."+a+r"\.(?:steam|gog|epic)\.[A-Za-z0-9_.-]{1,160}",key):
        return "artwork"
    return None

def checked_local(data, account, categories):
    if not isinstance(data, dict) or len(data)>MAX_FILES:
        raise ValueError("Invalid browser data")
    out = {}
    for key, value in data.items():
        category = local_category(key, account)
        if category not in categories:
            raise ValueError("Unsupported or foreign browser data")
        if not isinstance(value, str) or len(value.encode("utf-8")) > MAX_LOCAL:
            raise ValueError("Invalid browser value")
        if key.startswith("morph.play."):
            import math
            number=float(value)
            if not math.isfinite(number) or not 0<=number<=10**13:
                raise ValueError("Invalid playtime")
        elif key.startswith("morph.shortcut."):
            if not re.fullmatch(r"morph\.play\."+re.escape(account)+r"\.(?:gog|epic)\.[A-Za-z0-9_.-]{1,160}", value):
                raise ValueError("Invalid shortcut link")
        else:
            json.loads(value)
        out[key]=value
    if len(encoded(out))>MAX_LOCAL:
        raise ValueError("Browser backup exceeds size limit")
    return out

@contextlib.contextmanager
def directory(root, parts=(), create=False, owner=None):
    """Traverse data directories by descriptors, never follow a child symlink."""
    root = Path(root).resolve(strict=True)
    fd = os.open(root, os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
    try:
        for part in parts:
            if not part or part in (".","..") or "/" in part or "\x00" in part:
                raise ValueError("Invalid backup directory")
            try:
                nextfd=os.open(part,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=fd)
            except FileNotFoundError:
                if not create: raise
                os.mkdir(part,0o700,dir_fd=fd)
                nextfd=os.open(part,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=fd)
                if owner is not None and os.geteuid()==0:
                    with contextlib.suppress(OSError): os.fchown(nextfd,*owner)
            os.close(fd); fd=nextfd
        yield fd
    finally:
        os.close(fd)

@contextlib.contextmanager
def open_at(fd,name,limit=MAX_BYTES):
    if "/" in name or name in (".",".."):
        raise ValueError("Invalid filename")
    handle=os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=fd)
    with os.fdopen(handle,"rb") as stream:
        info=os.fstat(stream.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_size>limit:
            raise ValueError("Backup file is too large or not regular")
        yield stream,info.st_size

def read_at(fd,name,limit=MAX_BYTES):
    with open_at(fd,name,limit) as (stream,_):
        value=stream.read(limit+1)
        if len(value)>limit:raise ValueError("Backup file exceeds size limit")
        return value

def stream_digest(source,output=None,expected_size=None,expected_sha=None,check_image=False):
    """Bounded reads; the artwork never becomes a giant base64 JSON value."""
    sha=hashlib.sha256();size=0;prefix=b""
    while True:
        chunk=source.read(CHUNK)
        if not chunk:break
        if size==0:prefix=chunk[:12]
        size+=len(chunk)
        if expected_size is not None and size>expected_size:
            raise ValueError("Archive entry is larger than declared")
        sha.update(chunk)
        if output is not None:output.write(chunk)
    if expected_size is not None and size!=expected_size:raise ValueError("Artwork size changed")
    result=sha.hexdigest()
    if expected_sha is not None and result!=expected_sha:raise ValueError("Artwork checksum mismatch")
    if check_image:validate_image_header(prefix)
    return {"size":size,"sha256":result}

def validate_image_header(prefix):
    if not (prefix.startswith(b"\x89PNG\r\n\x1a\n") or prefix.startswith(b"\xff\xd8\xff") or prefix.startswith(b"RIFF") and prefix[8:12]==b"WEBP" or prefix.startswith(b"\x00\x00\x01\x00")):
        raise ValueError("Invalid artwork image")

def atomic_image(fd,name,source,entry,owner=None):
    if not GRID_NAME.fullmatch(name):raise ValueError("Invalid artwork filename")
    tmp=".morph-art-"+secrets.token_hex(12)
    handle=os.open(tmp,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=fd)
    try:
        with os.fdopen(handle,"wb") as stream:
            if owner is not None and os.geteuid()==0:
                with contextlib.suppress(OSError):os.fchown(stream.fileno(),*owner)
            stream_digest(source,stream,entry["size"],entry["sha256"],True)
            stream.flush();os.fsync(stream.fileno())
        os.replace(tmp,name,src_dir_fd=fd,dst_dir_fd=fd)
        with contextlib.suppress(OSError):os.fsync(fd)
    finally:
        with contextlib.suppress(FileNotFoundError):os.unlink(tmp,dir_fd=fd)

def atomic_at(fd,name,data,owner=None,exclusive=False):
    if "/" in name or name in (".",".."):
        raise ValueError("Invalid filename")
    tmp=".morph-backup-"+secrets.token_hex(12)
    handle=os.open(tmp,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=fd)
    try:
        with os.fdopen(handle,"wb") as stream:
            if owner is not None and os.geteuid()==0:
                with contextlib.suppress(OSError): os.fchown(stream.fileno(),*owner)
            stream.write(data);stream.flush();os.fsync(stream.fileno())
        if exclusive:
            # Unique, internally generated names. Link fails if the name exists.
            try: os.link(tmp,name,src_dir_fd=fd,dst_dir_fd=fd,follow_symlinks=False)
            except OSError:
                # FAT/exFAT does not support hard links. Check no existing name.
                try: os.stat(name,dir_fd=fd,follow_symlinks=False)
                except FileNotFoundError: os.rename(tmp,name,src_dir_fd=fd,dst_dir_fd=fd)
                else: raise ValueError("Backup name already exists")
        else:
            os.replace(tmp,name,src_dir_fd=fd,dst_dir_fd=fd)
        with contextlib.suppress(OSError): os.fsync(fd)
    finally:
        with contextlib.suppress(FileNotFoundError): os.unlink(tmp,dir_fd=fd)

def safe_json(root,parts,name):
    try:
        with directory(root,parts) as fd:
            return json.loads(read_at(fd,name))
    except FileNotFoundError:
        return None

def archive(payload,version,account,categories,kind):
    raw=encoded(payload)
    if len(raw)>MAX_BYTES: raise ValueError("Backup exceeds size limit")
    info={"format":FORMAT,"plugin":"MorphUI","version":version,"account":account,
          "created":datetime.now(timezone.utc).isoformat(),"kind":kind,
          "categories":categories,"size":len(raw),"sha256":digest(raw)}
    out=io.BytesIO()
    with zipfile.ZipFile(out,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        z.writestr("manifest.json",encoded(info))
        z.writestr("data.json",raw)
    return out.getvalue(),info

def unpack(data,account):
    if len(data)>MAX_BYTES: raise ValueError("Backup exceeds size limit")
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            infos=z.infolist()
            if len(infos)!=2 or {i.filename for i in infos}!={"manifest.json","data.json"}:
                raise ValueError("Invalid MorphUI archive entries")
            mi=z.getinfo("manifest.json"); di=z.getinfo("data.json")
            if mi.file_size>8192 or di.file_size>MAX_BYTES or any(i.flag_bits&1 for i in infos):
                raise ValueError("Invalid archive size or encryption")
            manifest=json.loads(z.read(mi));raw=z.read(di)
    except (OSError,ValueError,RuntimeError,zipfile.BadZipFile) as exc:
        raise ValueError("Invalid or damaged MorphUI backup") from exc
    if not isinstance(manifest,dict) or manifest.get("format")!=FORMAT or manifest.get("plugin")!="MorphUI":
        raise ValueError("Unsupported MorphUI backup format")
    if manifest.get("account")!=account:
        raise ValueError("Backup belongs to a different Steam account")
    if manifest.get("size")!=len(raw) or manifest.get("sha256")!=digest(raw):
        raise ValueError("Backup checksum mismatch")
    categories=validate_categories(manifest.get("categories"))
    payload=json.loads(raw)
    if not isinstance(payload,dict) or set(payload)!={"files","local","activity","setup","grid"}:
        raise ValueError("Invalid backup data")
    checked_local(payload["local"],account,categories)
    if not isinstance(payload["files"],dict) or not isinstance(payload["setup"],dict):
        raise ValueError("Invalid backup sections")
    return manifest,payload

def artwork_image(name,data):
    if not isinstance(name,str) or not GRID_NAME.fullmatch(name) or not isinstance(data,bytes) or len(data)>MAX_ART_FILE:
        raise ValueError("Invalid custom artwork")
    validate_image_header(data[:12])
    return data

def verify_archive(z,account,verify_art=True):
    """Validate metadata and exact member allowlist for both archive formats."""
    infos=z.infolist()
    names=[i.filename for i in infos]
    if len(infos)>MAX_ART_FILES+2 or len(set(names))!=len(names) or not {"manifest.json","data.json"}<=set(names):
        raise ValueError("Invalid MorphUI archive entries")
    if any(i.flag_bits&1 for i in infos):raise ValueError("Encrypted backups are unsupported")
    mi=z.getinfo("manifest.json");di=z.getinfo("data.json")
    if mi.file_size>MAX_MANIFEST or di.file_size>MAX_BYTES:raise ValueError("Backup metadata exceeds size limit")
    manifest=json.loads(z.read(mi));raw=z.read(di)
    if not isinstance(manifest,dict) or manifest.get("format") not in (FORMAT,STREAM_FORMAT) or manifest.get("plugin")!="MorphUI":
        raise ValueError("Unsupported MorphUI backup format")
    if manifest.get("account")!=account:raise ValueError("Backup belongs to a different Steam account")
    if manifest.get("size")!=len(raw) or manifest.get("sha256")!=digest(raw):raise ValueError("Backup checksum mismatch")
    categories=validate_categories(manifest.get("categories"))
    payload=json.loads(raw)
    if not isinstance(payload,dict) or set(payload)!={"files","local","activity","setup","grid"}:raise ValueError("Invalid backup data")
    checked_local(payload["local"],account,categories)
    if not isinstance(payload["files"],dict) or not isinstance(payload["setup"],dict):raise ValueError("Invalid backup sections")
    artworks={}
    if manifest["format"]==FORMAT:
        if set(names)!={"manifest.json","data.json"}:raise ValueError("Unexpected legacy archive entries")
        return manifest,payload,artworks
    artworks=manifest.get("artwork")
    if not isinstance(artworks,dict) or len(artworks)>MAX_ART_FILES or artworks and "artwork" not in categories or payload["grid"]:
        raise ValueError("Invalid artwork index")
    if set(names)!={"manifest.json","data.json"}|{"artwork/"+name for name in artworks}:
        raise ValueError("Unexpected archive entries")
    total=0
    for name,entry in artworks.items():
        if not GRID_NAME.fullmatch(name) or not isinstance(entry,dict) or set(entry)!={"size","sha256"} or type(entry["size"]) is not int or not 1<=entry["size"]<=MAX_ART_FILE or not isinstance(entry["sha256"],str) or not re.fullmatch(r"[a-f0-9]{64}",entry["sha256"]):
            raise ValueError("Invalid artwork index entry")
        zi=z.getinfo("artwork/"+name)
        if zi.file_size!=entry["size"]:raise ValueError("Artwork size mismatch")
        if zi.compress_type not in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED):raise ValueError("Unsupported artwork encoding")
        total+=entry["size"]
        if total>MAX_ART_BYTES:raise ValueError("Artwork collection exceeds 16 GiB safety limit")
        if verify_art:
            with z.open(zi) as source:stream_digest(source,expected_size=entry["size"],expected_sha=entry["sha256"],check_image=True)
    return manifest,payload,artworks

EPIC_FIELDS={"app_name","title","version","base_urls","install_path","executable","launch_parameters","can_run_offline","requires_ot","is_dlc","save_path","needs_verification","install_size","platform","prereq_info","uninstaller","egl_guid","is_preloaded","install_tags","manifest_path"}
def epic_record(row):
    # Preserve Legendary's installed model, but discard authentication-like
    # extras and signed CDN URLs. No user.json or cached account metadata.
    if not isinstance(row,dict): return {}
    from urllib.parse import urlsplit,urlunsplit
    result={k:v for k,v in row.items() if k in EPIC_FIELDS and k not in ("manifest_path",)}
    if "base_urls" in result:
        values=[]
        for item in result["base_urls"] if isinstance(result["base_urls"],list) else []:
            if not isinstance(item,str):continue
            u=urlsplit(item)
            if u.scheme in ("https","http") and u.hostname and not u.username and not u.password:
                values.append(urlunsplit((u.scheme,u.netloc,u.path,"","")))
        result["base_urls"]=values
    return result

def file_specs(account):
    return {"settings.json":("appearance","settings"),"home-layout.json":("appearance","settings"),
            "appearance.json":("appearance","settings"),"saved-colors.json":("appearance","settings"),
            "tabs-"+account+".json":("library","settings"),
            "completed-"+account+".json":("completed","settings"),
            "backup-recovery-"+account+".json":("setup","settings"),
            "artwork.json":("artwork","settings"),"steamgriddb_artwork_cache.json":("artwork","runtime"),
            "hltb.json":("recommendations","runtime"),"proton.json":("recommendations","runtime")}

def shape(name,value,account,validators):
    if name.startswith("tabs-"):
        return validators["tabs"](value)
    if name.startswith("completed-"):
        if not isinstance(value,list) or len(value)>10000: raise ValueError("Invalid completed data")
        result=[validators["completed"](v) for v in value]
        if len({v["key"] for v in result})!=len(result): raise ValueError("Duplicate completed games")
        return result
    if name.startswith("backup-recovery-"):
        if not isinstance(value,dict) or len(value)>4000:raise ValueError("Invalid recovery settings")
        result={}
        for key,row in value.items():
            if not isinstance(key,str) or not re.fullmatch(r"(?:gog|epic):[A-Za-z0-9_-]{1,128}",key) or not isinstance(row,dict):raise ValueError("Invalid recovery record")
            relative=row.get("relative");tool=row.get("tool")
            if not isinstance(relative,str) or not 1<=len(relative)<=1024 or Path(relative).is_absolute() or ".." in Path(relative.replace("\\","/")).parts:raise ValueError("Invalid recovery executable")
            result[key]={"relative":relative,"tool":tool if isinstance(tool,str) and TOOLS.fullmatch(tool) and "proton" in tool.lower() else None}
        return result
    if name=="settings.json":
        if not isinstance(value,dict) or type(value.get("enabled")) is not bool: raise ValueError("Invalid home setting")
        return {"enabled":value["enabled"]}
    if name=="home-layout.json":
        if not isinstance(value,dict): raise ValueError("Invalid layout")
        return {"layout":validators["layout"](value.get("layout"))}
    if name=="saved-colors.json":
        if not isinstance(value,list) or len(value)>12 or any(not isinstance(c,str) or not re.fullmatch(r"#[a-fA-F0-9]{6}",c) for c in value): raise ValueError("Invalid saved colors")
        return value
    if name=="artwork.json":
        if not isinstance(value,dict): raise ValueError("Invalid artwork setting")
        return {"steamgriddb_enabled":value.get("steamgriddb_enabled",True) is True}
    if not isinstance(value,dict): raise ValueError("Invalid data file")
    if name=="appearance.json":
        # Strict field allowlist, including existing per-layout geometry.
        colors={"accent","background","surface","primary","secondary","cardOutline","playOutline","statsColor","screenshotOutline","detailOutline","buttonOutline"}
        ranges={"cardSize":(80,120),"cardRadius":(-1,20),"cardGap":(50,150),"cardGapX":(0,150),"cardGapY":(0,150),"cardSkew":(-15,15),"cardOutlineWidth":(0,6),"playOutlineWidth":(0,6),"statsOpacity":(-1,100),"screenshotOutlineWidth":(0,6),"detailOutlineWidth":(0,6),"buttonOutlineWidth":(0,6)}
        def fields(obj,profile=False):
            if not isinstance(obj,dict): raise ValueError("Invalid layout profile")
            result={}
            for key,v in obj.items():
                if key in colors and isinstance(v,str) and (not v or re.fullmatch(r"#[a-fA-F0-9]{6}",v)): result[key]=v
                elif key in ranges and type(v) is int and ranges[key][0]<=v<=ranges[key][1]: result[key]=v
                elif key=="cardShape" and v in ("default","poster","square","wide"): result[key]=v
                elif key=="cardSkewHomeOnly" and type(v) is bool: result[key]=v
                elif key=="menuFocus" and v in ("line","full"): result[key]=v
                elif key=="motion" and not profile: result[key]=validate_motion(v)
                elif key=="layoutGeometry" and not profile and isinstance(v,dict):
                    result[key]={validators["layout"](k):fields(p,True) for k,p in v.items()}
                else: raise ValueError("Invalid appearance field: "+key)
            return result
        return fields(value)
    # Only public cache structures. No credentials or arbitrary paths are read.
    return value

def validate_motion(value):
    ranges = {"mode": (0, 7), "duration": (80, 1000), "intensity": (0, 100),
              "scale": (100, 125), "ease": (0, 4), "edgeWidth": (0, 45),
              "opacity": (0, 100), "fadeDuration": (50, 1200), "staggerDelay": (0, 200),
              "bgDuration": (0, 1600), "textDuration": (0, 1000), "edgeDirection": (0, 2),
              "screen": (0, 5), "screenDuration": (50, 1200), "screenIntensity": (0, 100)}
    flags = {"enabled", "edge", "focus", "fadeIn", "fadeOut", "stagger", "cross", "bgFade", "textFade"}
    if not isinstance(value, dict) or set(value) != {"home", "library"}:
        raise ValueError("Invalid animation profiles")
    for profile in value.values():
        if not isinstance(profile, dict) or set(profile) != flags | set(ranges):
            raise ValueError("Invalid animation settings")
        if any(type(profile[k]) is not bool for k in flags):
            raise ValueError("Invalid animation flag")
        if any(type(profile[k]) is not int or not lo <= profile[k] <= hi for k, (lo, hi) in ranges.items()):
            raise ValueError("Invalid animation range")
    return value


class Manager:
    def __init__(self,settings,runtime,home,user,locations,version,validators):
        self.roots={"settings":Path(settings),"runtime":Path(runtime)}
        self.home=Path(home).resolve(strict=True)
        self.owner=(user.pw_uid,user.pw_gid)
        self.version=version
        self.validators=validators
        self.targets={"internal":(self.home,("Documents","MorphUI Backups"),"Internal · Documents")}
        self.game_locations=[Path(loc["path"]) for loc in locations]
        for loc in locations:
            if loc["key"].startswith("sd:"):
                mount=Path(loc["path"]).parent.parent
                if mount.is_dir() and not mount.is_symlink() and os.path.ismount(mount):
                    self.targets[loc["key"]]=(mount,("MorphUI","Backups"),"Removable · "+mount.name)

    def destinations(self):
        return [{"id":k,"label":label,"path":str(root.joinpath(*parts))} for k,(root,parts,label) in self.targets.items()]

    def _target(self,destination):
        if destination not in self.targets: raise ValueError("Backup drive is not connected")
        return self.targets[destination]

    def list(self,destination,account):
        validate_account(account)
        root,parts,_=self._target(destination)
        try:
            with directory(root,parts) as fd:
                files=[]
                for name in os.listdir(fd):
                    if not BACKUP_NAME.fullmatch(name): continue
                    try:
                        s=os.stat(name,dir_fd=fd,follow_symlinks=False)
                        if not stat.S_ISREG(s.st_mode) or s.st_size>MAX_ZIP: continue
                        # Only names, dates and size here; verify content on selection.
                        files.append({"name":name,"size":s.st_size,"modified":int(s.st_mtime)})
                    except OSError: continue
                return sorted(files,key=lambda x:(x["modified"],x["name"]),reverse=True)[:200]
        except FileNotFoundError:
            return []

    def _activity(self,account):
        path=self.roots["settings"]/("activity-"+account+".sqlite3")
        if not path.exists(): return None
        if path.is_symlink() or not path.is_file(): raise ValueError("Unsafe activity database")
        with contextlib.closing(sqlite3.connect(path.as_uri()+"?mode=ro",uri=True,timeout=5)) as db:
            db.execute("PRAGMA query_only=ON")
            db.execute("BEGIN")
            tables={r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
            sessions=[json.loads(r[0]) for r in db.execute("SELECT payload FROM sessions LIMIT 200001")]
            lifetime=[json.loads(r[0]) for r in db.execute("SELECT payload FROM lifetime LIMIT 15001")] if "lifetime" in tables else []
            meta=dict(db.execute("SELECT key,value FROM history_meta WHERE key IN ('cutoff','status')")) if "history_meta" in tables else {}
            return {"sessions":sessions,"lifetime":lifetime,"meta":meta}

    def _grid_location(self,account):
        paths=[(".local","share","Steam","userdata",account,"config"),(".steam","steam","userdata",account,"config")]
        for parts in paths:
            candidate=self.home.joinpath(*parts)
            if candidate.is_dir():
                resolved=candidate.resolve()
                if resolved.is_relative_to(self.home):
                    return resolved.relative_to(self.home).parts+("grid",)
        return None

    def _write_grid(self,account,z):
        parts=self._grid_location(account)
        if parts is None:return {}
        result={};total=0
        try:
            with directory(self.home,parts) as fd:
                for name in sorted(os.listdir(fd)):
                    if not GRID_NAME.fullmatch(name):continue
                    if len(result)>=MAX_ART_FILES:raise ValueError("Artwork collection exceeds file-count safety limit")
                    # A symlink or unrelated/corrupt file is not a custom image.
                    try:
                        s=os.stat(name,dir_fd=fd,follow_symlinks=False)
                        if not stat.S_ISREG(s.st_mode):continue
                    except FileNotFoundError:continue
                    if s.st_size>MAX_ART_FILE:raise ValueError("Artwork file exceeds 128 MiB: "+name)
                    try:
                        with open_at(fd,name,MAX_ART_FILE) as (source,size):
                            prefix=source.read(12);source.seek(0)
                            try:validate_image_header(prefix)
                            except ValueError:continue
                            total+=size
                            if total>MAX_ART_BYTES:raise ValueError("Artwork collection exceeds 16 GiB safety limit")
                            zi=zipfile.ZipInfo("artwork/"+name)
                            # PNG/JPEG/WebP/ICO are already encoded. Storing them
                            # directly avoids CPU-heavy encoding and RAM spikes.
                            zi.compress_type=zipfile.ZIP_STORED
                            zi.external_attr=0o600<<16
                            with z.open(zi,"w",force_zip64=True) as output:
                                entry=stream_digest(source,output,expected_size=size,check_image=True)
                            result[name]=entry
                    except FileNotFoundError:continue
        except FileNotFoundError:pass
        return result

    def _gog_installed(self,account):
        found={}
        for root in self.game_locations[:16]:
            if root.is_symlink() or not root.is_dir():continue
            candidates=[]
            try:
                candidates.extend(x for x in sorted(root.iterdir())[:200] if x.name!=".morphui-restarts")
                restarts=root/".morphui-restarts"
                if restarts.is_dir() and not restarts.is_symlink():
                    for product in sorted(restarts.iterdir())[:200]:
                        if product.is_symlink() or not product.is_dir():continue
                        for attempt in sorted(product.iterdir())[-40:]:
                            if attempt.is_dir() and not attempt.is_symlink():
                                candidates.extend(sorted(attempt.iterdir())[:20])
            except OSError:continue
            for game in candidates:
                try:
                    if not game.is_dir() or game.is_symlink() or not game.resolve().is_relative_to(root.resolve()):continue
                    rel=game.relative_to(root)
                    if any(root.joinpath(*rel.parts[:i]).is_symlink() for i in range(1,len(rel.parts)+1)):continue
                    marker=safe_json(root,rel.parts,".morphui-gog-install.json")
                    if not isinstance(marker,dict) or marker.get("store")!="gog" or marker.get("account")!=digest(account.encode())[:24] or marker.get("completed") is not True:continue
                    product=marker.get("product")
                    if isinstance(product,str) and re.fullmatch(r"[0-9]{1,20}",product):
                        found[product]=str(game.resolve())
                except (ValueError,OSError):continue
        return found

    def _setup(self,account):
        # Record only plugin-controlled data and installed game identities. Do not
        # include Legendary/GOG login data, API keys, native VDFs, or prefixes.
        base=self.home/".local/share/morphui"
        result={"epic_installed":{},"gog_installed":self._gog_installed(account),"gog_shortcuts":{},"epic_shortcuts":{},"compatibility":{}}
        legend=base/"legendary"/account
        installed=safe_json(self.home,(".local","share","morphui","legendary",account),"installed.json")
        if isinstance(installed,dict):
            for product,row in installed.items():
                if PRODUCT.fullmatch(product) and isinstance(row,dict):
                    # Only fields needed for re-recognition and Legendary's installed model.
                    result["epic_installed"][product]=epic_record(row)
        hashed=digest(account.encode())[:24]
        def markers(folder,pattern,kind):
            if folder.is_symlink() or not folder.is_dir(): return
            for path in folder.glob(pattern):
                if len(result[kind])>=2000: break
                try:
                    rel=path.relative_to(self.home)
                    row=safe_json(self.home,rel.parts[:-1],rel.name)
                    if isinstance(row,dict):
                        fields=("account","product","relative","app_id","tool") if kind=="gog_shortcuts" else ("relative","app_id","tool","install_dir")
                        result[kind][str(path.relative_to(folder))]={k:row[k] for k in fields if k in row}
                except (OSError,ValueError): continue
        markers(base/"gog-launch"/hashed,"*/*.json","gog_shortcuts")
        markers(legend,"morph-shortcut-*.json","epic_shortcuts")
        compat=base/"compatibility"
        paths=list(result["gog_installed"].values())+[r.get("install_path") for r in result["epic_installed"].values() if isinstance(r.get("install_path"),str)]
        allowed_profiles={digest(str(Path(path).resolve()).encode()) for path in paths}
        if compat.is_dir() and not compat.is_symlink():
            for child in list(compat.iterdir())[:4000]:
                if child.is_symlink() or child.name not in allowed_profiles or not child.is_dir(): continue
                values={}
                for file,allowed in (("profile",PROFILES),("bundled",{"bundled-on","bundled-off"})):
                    try:
                        with directory(self.home,child.relative_to(self.home).parts) as fd: value=read_at(fd,file,256).decode().strip()
                        if value in allowed: values[file]=value
                    except (OSError,ValueError): pass
                if values: result["compatibility"][child.name]=values
        return result

    def snapshot(self,account,categories,local):
        categories=validate_categories(categories); account=validate_account(account)
        result={"files":{},"local":checked_local(local,account,categories),"activity":None,"setup":{},"grid":{}}
        for name,(category,root) in file_specs(account).items():
            if category not in categories: continue
            value=safe_json(self.roots[root],(),name)
            if value is not None: result["files"][name]=shape(name,value,account,self.validators)
        if "activity" in categories: result["activity"]=self._activity(account)
        if "setup" in categories: result["setup"]=self._setup(account)
        return result

    def create(self,destination,account,categories,local,kind="backup"):
        if kind not in ("backup","auto","before-restore"):raise ValueError("Invalid backup type")
        root,parts,_=self._target(destination)
        categories=validate_categories(categories)
        payload=self.snapshot(account,categories,local)
        self._validate_payload(payload,categories,account)
        raw=encoded(payload)
        if len(raw)>MAX_BYTES:raise ValueError("Backup metadata exceeds size limit")
        info={"format":STREAM_FORMAT,"plugin":"MorphUI","version":self.version,"account":account,
              "created":datetime.now(timezone.utc).isoformat(),"kind":kind,
              "categories":categories,"size":len(raw),"sha256":digest(raw)}
        name="MorphUI-"+kind+"-"+datetime.now(timezone.utc).strftime("%Y-%m-%dT%H-%M-%SZ")+"-"+secrets.token_hex(4)+".zip"
        tmp=".morph-backup-"+secrets.token_hex(12)
        with directory(root,parts,True,self.owner) as fd:
            handle=os.open(tmp,os.O_RDWR|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=fd)
            try:
                with os.fdopen(handle,"w+b") as stream:
                    if os.geteuid()==0:
                        with contextlib.suppress(OSError):os.fchown(stream.fileno(),*self.owner)
                    with zipfile.ZipFile(stream,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=5,allowZip64=True) as z:
                        z.writestr("data.json",raw)
                        info["artwork"]=self._write_grid(account,z) if "artwork" in categories else {}
                        z.writestr("manifest.json",encoded(info))
                    stream.flush();os.fsync(stream.fileno())
                    size=os.fstat(stream.fileno()).st_size
                    stream.seek(0)
                    # Verify every binary image and metadata, not just filenames,
                    # before publishing the archive to the user's backup list.
                    with zipfile.ZipFile(stream) as z:verify_archive(z,account)
                try:os.link(tmp,name,src_dir_fd=fd,dst_dir_fd=fd,follow_symlinks=False)
                except OSError:
                    try:os.stat(name,dir_fd=fd,follow_symlinks=False)
                    except FileNotFoundError:os.rename(tmp,name,src_dir_fd=fd,dst_dir_fd=fd)
                    else:raise ValueError("Backup name already exists")
                with contextlib.suppress(OSError):os.fsync(fd)
            finally:
                with contextlib.suppress(FileNotFoundError):os.unlink(tmp,dir_fd=fd)
        return {"name":name,"path":str(root.joinpath(*parts,name)),"size":size,"manifest":{k:v for k,v in info.items() if k!="artwork"}}

    @contextlib.contextmanager
    def _open(self,destination,name,account,verify_art=True):
        validate_account(account)
        if not isinstance(name,str) or not BACKUP_NAME.fullmatch(name):raise ValueError("Invalid backup filename")
        root,parts,_=self._target(destination)
        with directory(root,parts) as fd,open_at(fd,name,MAX_ZIP) as (stream,size):
            sha=stream_digest(stream,expected_size=size)["sha256"] if verify_art else None
            stream.seek(0)
            try:
                z=zipfile.ZipFile(stream)
            except (OSError,ValueError,RuntimeError,zipfile.BadZipFile) as exc:
                raise ValueError("Invalid or damaged MorphUI backup") from exc
            with z:
                info,payload,artworks=verify_archive(z,account,verify_art)
                yield info,payload,sha,artworks,z

    def inspect(self,destination,name,account):
        with self._open(destination,name,account) as (info,payload,sha,artworks,_):
            self._validate_payload(payload,info["categories"],account)
            legacy=payload["grid"]
            return {"manifest":{k:v for k,v in info.items() if k!="artwork"},"sha256":sha,"local":payload["local"],"files":len(payload["files"]),
                    "sessions":len((payload["activity"] or {}).get("sessions",[])),
                    "games":len(payload["setup"].get("epic_installed",{}))+len(payload["setup"].get("gog_installed",{})),
                    "artwork":len(artworks) if artworks else len(legacy),
                    "artworkBytes":sum(x["size"] for x in artworks.values()) if artworks else sum(len(base64.b64decode(v,validate=True)) for v in legacy.values())}

    def _validate_payload(self,payload,categories,account):
        specs=file_specs(account)
        for name,value in payload["files"].items():
            if name not in specs or specs[name][0] not in categories: raise ValueError("Unexpected data file")
            shape(name,value,account,self.validators)
        a=payload["activity"]
        if a is not None:
            if "activity" not in categories or not isinstance(a,dict) or set(a)!={"sessions","lifetime","meta"}: raise ValueError("Invalid activity")
            if not isinstance(a["sessions"],list) or len(a["sessions"])>200000 or not isinstance(a["lifetime"],list) or len(a["lifetime"])>15000: raise ValueError("Activity backup is too large")
            for row in a["sessions"]: self.validators["session"](row)
            for row in a["lifetime"]:
                if not isinstance(row,dict) or type(row.get("ms")) is not int or not 0<=row["ms"]<=10**13 or any(type(row.get(k)) is not int or not 0<=row[k]<=4102444800000 for k in ("firstPlayed","lastPlayed")): raise ValueError("Invalid lifetime data")
                self.validators["session"]({**{k:row[k] for k in ("appId","key","title","source","poster") if k in row},"appId":row.get("appId") or 1,"id":"probe","start":1000,"end":2000,"spans":[[1000,2000]]})
            if not isinstance(a["meta"],dict) or set(a["meta"])-{"cutoff","status"} or any(not isinstance(v,str) or len(v)>500 for v in a["meta"].values()) or "cutoff" in a["meta"] and not re.fullmatch(r"[0-9]{1,13}",a["meta"]["cutoff"]): raise ValueError("Invalid activity metadata")
        grid=payload["grid"]
        if not isinstance(grid,dict) or len(grid)>4000 or grid and "artwork" not in categories:raise ValueError("Invalid artwork data")
        for name,value in grid.items():
            if not isinstance(value,str):raise ValueError("Invalid artwork payload")
            artwork_image(name,base64.b64decode(value,validate=True))
        setup=payload["setup"]
        if setup and ("setup" not in categories or set(setup)!={"epic_installed","gog_installed","gog_shortcuts","epic_shortcuts","compatibility"} or any(not isinstance(v,dict) or len(v)>4000 for v in setup.values())): raise ValueError("Invalid setup data")

    def _restore_activity(self,account,a):
        if a is None:return
        path=self.roots["settings"]/("activity-"+account+".sqlite3")
        if path.is_symlink() or path.exists() and not path.is_file():raise ValueError("Unsafe activity database")
        db=self.validators["activity_db"](account)
        with contextlib.closing(db),db:
            db.execute("CREATE TABLE IF NOT EXISTS lifetime (key TEXT PRIMARY KEY, payload TEXT NOT NULL)")
            db.execute("CREATE TABLE IF NOT EXISTS history_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
            db.executemany("INSERT INTO sessions(id,start,end,payload) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET end=excluded.end,payload=excluded.payload WHERE excluded.end >= sessions.end AND excluded.start = sessions.start",[(r["id"],r["start"],r["end"],encoded(r).decode()) for r in a["sessions"]])
            for row in a["lifetime"]:
                old=db.execute("SELECT payload FROM lifetime WHERE key=?",(row["key"],)).fetchone()
                if old:
                    previous=json.loads(old[0])
                    row={**row,"ms":max(previous.get("ms",0),row["ms"]),"firstPlayed":min((v for v in (previous.get("firstPlayed"),row["firstPlayed"]) if v),default=0),"lastPlayed":max(previous.get("lastPlayed",0),row["lastPlayed"])}
                db.execute("INSERT OR REPLACE INTO lifetime VALUES(?,?)",(row["key"],encoded(row).decode()))
            for k,v in a["meta"].items():
                db.execute("INSERT OR IGNORE INTO history_meta VALUES(?,?)",(k,v))

    def _existing_epic(self,account,product,row):
        if not isinstance(product,str) or not PRODUCT.fullmatch(product) or not isinstance(row,dict):return None
        row=epic_record(row)
        name=self.validators["epic_folder"](account,product)
        expected=[p.parent/"Epic"/name for p in self.game_locations]
        relative=row.get("executable")
        if not isinstance(relative,str) or not relative or len(relative)>1024:return None
        if row.get("needs_verification") or row.get("is_dlc") or row.get("is_preloaded"):return None
        candidates=[]
        for root in expected:
            if root.is_symlink() or root.parent.is_symlink() or root.parent.parent.is_symlink() or not root.is_dir():continue
            exe=root/relative.replace("\\","/").lstrip("/")
            if exe.is_file() and not exe.is_symlink() and exe.suffix.lower()==".exe" and exe.resolve().is_relative_to(root.resolve()):
                candidates.append(root.resolve())
        if not candidates:return None
        old=Path(str(row.get("install_path","")))
        chosen=next((x for x in candidates if x==old.resolve()),None) if old.is_absolute() else None
        if chosen is None and len(candidates)==1:chosen=candidates[0]
        if chosen is None:return None
        return {**row,"app_name":product,"install_path":str(chosen)}

    def _setup_writes(self,account,setup,live_shortcuts):
        # Restore installed-game records only when the original game payload is
        # still present at a verified MorphUI location. Never import tokens.
        writes=[]; skipped=0; recognized=0
        if not setup:return writes,recognized,skipped
        ep={}; relocated={}
        current_gog=self._gog_installed(account)
        for product,original in setup.get("gog_installed",{}).items():
            if product in current_gog and isinstance(original,str):
                relocated[digest(str(Path(original)).encode())]=digest(current_gog[product].encode())
                recognized+=1
            else:skipped+=1
        for product,row in setup.get("epic_installed",{}).items():
            valid=self._existing_epic(account,product,row)
            if valid is not None:
                ep[product]=valid;recognized+=1
                if isinstance(row.get("install_path"),str):
                    relocated[digest(row["install_path"].encode())]=digest(valid["install_path"].encode())
            else: skipped+=1
        legend=(".local","share","morphui","legendary",account)
        if ep:
            old=safe_json(self.home,legend,"installed.json")
            writes.append((self.home,legend,"installed.json",encoded({**(old if isinstance(old,dict) else {}),**ep}),self.owner))
        # Restore saved shortcut links only if Steam still owns the same ID.
        # Missing shortcuts remain available as Set up Play, not stale Play.
        hashed=digest(account.encode())[:24]
        recovery={}
        for name,row in setup.get("gog_shortcuts",{}).items():
            if not isinstance(row,dict) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,160}/[a-f0-9]{24}\.json",name): continue
            product,filename=name.split("/")
            if row.get("account")!=hashed or row.get("product")!=product or product not in current_gog: skipped+=1;continue
            relative=row.get("relative")
            root=Path(current_gog[product])
            if not isinstance(relative,str) or not (root/relative).is_file() or not (root/relative).resolve().is_relative_to(root):skipped+=1;continue
            recovery["gog:"+product]={"relative":relative,"tool":row.get("tool")}
            if filename!=digest(str(root).encode())[:24]+".json" or not self._live_shortcut(row,live_shortcuts): skipped+=1;continue
            writes.append((self.home,(".local","share","morphui","gog-launch",hashed,product),filename,encoded(row),self.owner))
        for name,row in setup.get("epic_shortcuts",{}).items():
            m=re.fullmatch(r"morph-shortcut-([A-Za-z0-9_.-]{1,160})\.json",name)
            if not m or not isinstance(row,dict):continue
            product=m[1]
            if product not in ep:skipped+=1;continue
            root=Path(ep[product]["install_path"]);relative=row.get("relative")
            if not isinstance(relative,str) or not (root/relative).is_file() or not (root/relative).resolve().is_relative_to(root):skipped+=1;continue
            recovery["epic:"+product]={"relative":relative,"tool":row.get("tool")}
            if row.get("install_dir")!=ep[product].get("install_path") or not self._live_shortcut(row,live_shortcuts):skipped+=1;continue
            writes.append((self.home,legend,name,encoded(row),self.owner))
        if recovery:
            name="backup-recovery-"+account+".json"
            old=safe_json(self.roots["settings"],(),name)
            writes.append((self.roots["settings"],(),name,encoded({**(old if isinstance(old,dict) else {}),**recovery}),None))
        for key,row in setup.get("compatibility",{}).items():
            mapped=relocated.get(key)
            if not mapped or not isinstance(row,dict):continue
            for k,v in row.items():
                if isinstance(v,str) and (k=="profile" and v in PROFILES or k=="bundled" and v in {"bundled-on","bundled-off"}):
                    writes.append((self.home,(".local","share","morphui","compatibility",mapped),k,v.encode(),self.owner))
        return writes,recognized,skipped

    @staticmethod
    def _live_shortcut(row,live):
        app=row.get("app_id");relative=row.get("relative");tool=row.get("tool")
        return type(app) is int and 0x80000000<=app<=0xffffffff and app in live and isinstance(relative,str) and 0<len(relative)<1024 and not Path(relative).is_absolute() and ".." not in Path(relative.replace("\\","/")).parts and (tool is None or isinstance(tool,str) and TOOLS.fullmatch(tool) is not None and "proton" in tool.lower())

    def restore(self,destination,name,account,sha,categories,current_local,live_shortcuts):
        with self._open(destination,name,account) as (info,payload,actual,artworks,z):
            if sha!=actual:raise ValueError("Backup changed; preview it again")
            return self._restore_open(destination,account,categories,current_local,live_shortcuts,info,payload,artworks,z)

    def _restore_open(self,destination,account,categories,current_local,live_shortcuts,info,payload,artworks,z):
        categories=validate_categories(categories)
        if not set(categories)<=set(info["categories"]): raise ValueError("Category not in backup")
        self._validate_payload(payload,info["categories"],account)
        # Safety copy before modifying any data; no writes if it cannot be saved.
        safety=self.create(destination,account,categories,current_local,"before-restore")
        specs=file_specs(account);writes=[]
        for file,value in payload["files"].items():
            category,root=specs[file]
            if category in categories:
                writes.append((self.roots[root],(),file,encoded(shape(file,value,account,self.validators)),None))
        restore_art="artwork" in categories and bool(artworks or payload["grid"])
        target=self._grid_location(account) if restore_art else None
        if restore_art and target is None:raise ValueError("Steam artwork folder is unavailable. Sign into Steam and retry.")
        recognized=skipped=0
        if "setup" in categories:
            extra,recognized,skipped=self._setup_writes(account,payload["setup"],set(x for x in live_shortcuts if type(x) is int))
            recovery_name="backup-recovery-"+account+".json"
            existing=next((x for x in writes if x[2]==recovery_name),None)
            additional=next((x for x in extra if x[2]==recovery_name),None)
            if existing and additional:
                writes.remove(existing);extra.remove(additional)
                extra.append((*additional[:3],encoded({**json.loads(existing[3]),**json.loads(additional[3])}),additional[4]))
            writes.extend(extra)
        rollback=[];art_rollback=[]
        try:
            for root,parts,file,data,owner in writes:
                with directory(root,parts,True,owner) as fd:
                    try: before=read_at(fd,file)
                    except FileNotFoundError: before=None
                    rollback.append((root,parts,file,before,owner))
                    atomic_at(fd,file,data,owner)
            if restore_art:
                # The verified safety archive keeps prior images on disk;
                # rollback tracks names, not an in-memory copy of all artwork.
                with self._open(destination,safety["name"],account,verify_art=False) as (_,__,___,old_art,____):
                    with directory(self.home,target,True,self.owner) as fd:
                        for file in artworks or payload["grid"]:
                            try:
                                with open_at(fd,file,MAX_ART_FILE) as (prior,size):
                                    saved=old_art.get(file)
                                    if not saved:raise ValueError("Existing artwork was not in safety copy: "+file)
                                    stream_digest(prior,expected_size=saved["size"],expected_sha=saved["sha256"])
                                    existed=True
                            except FileNotFoundError:existed=False
                            if file in artworks:
                                entry=artworks[file]
                                with z.open("artwork/"+file) as source:atomic_image(fd,file,source,entry,self.owner)
                            else:
                                raw=artwork_image(file,base64.b64decode(payload["grid"][file],validate=True))
                                atomic_image(fd,file,io.BytesIO(raw),{"size":len(raw),"sha256":digest(raw)},self.owner)
                            art_rollback.append((file,existed))
            if "activity" in categories:
                activity=payload["activity"] or {"sessions":[],"lifetime":[],"meta":{}}
                outbox=payload["local"].get("morph.activity.outbox."+account)
                if outbox:
                    rows=json.loads(outbox)
                    if not isinstance(rows,list):raise ValueError("Invalid pending sessions")
                    activity={**activity,"sessions":activity["sessions"]+[self.validators["session"](row) for row in rows]}
                if payload["activity"] is not None or outbox:self._restore_activity(account,activity)
        except Exception as original:
            errors=[]
            if art_rollback:
                try:
                    with self._open(destination,safety["name"],account,verify_art=False) as (_,__,___,old_art,old_zip):
                        with directory(self.home,target,True,self.owner) as fd:
                            for file,existed in reversed(art_rollback):
                                try:
                                    if existed:
                                        with old_zip.open("artwork/"+file) as source:atomic_image(fd,file,source,old_art[file],self.owner)
                                    else:
                                        with contextlib.suppress(FileNotFoundError):os.unlink(file,dir_fd=fd)
                                except Exception:errors.append(file)
                except Exception:errors.append("artwork")
            for root,parts,file,before,owner in reversed(rollback):
                try:
                    with directory(root,parts,True,owner) as fd:
                        if before is None:
                            with contextlib.suppress(FileNotFoundError):os.unlink(file,dir_fd=fd)
                        else:atomic_at(fd,file,before,owner)
                except Exception:errors.append(file)
            if errors:raise ValueError("Restore interrupted; rollback incomplete. Safety backup: "+safety["name"]) from original
            raise
        return {"safety":safety["path"],"recognized":recognized,"skipped":skipped,
                "local":{k:v for k,v in payload["local"].items() if local_category(k,account) in categories}}

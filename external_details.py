import re
import html
import urllib.parse
import json
import logging
import urllib.request
import threading
import time

_EPIC_CACHE={}
_EPIC_LOCK=threading.Lock()

def _text(v):
    return html.unescape(re.sub(r"<[^>]*>", " ", v))[:1300] if isinstance(v,str) else ""

def _image(v):
    if isinstance(v,dict):
        variants=v.get("formatted_images")
        if isinstance(variants,list):
            ordered=sorted((x for x in variants if isinstance(x,dict)),key=lambda x: 0 if x.get("formatter_name")=="ggvgl" else 1)
            for item in ordered:
                url=_image(item.get("image_url"))
                if url: return url
        template=v.get("formatter_template_url")
        if isinstance(template,str):
            url=_image(template.replace("{formatter}","ggvgl"))
            if url: return url
        v=v.get("image_url") or v.get("url") or v.get("image") or v.get("path_full") or v.get("formatter") or v.get("thumbnail") or v.get("imageUrl")
    if not isinstance(v,str):
        return None
    if re.fullmatch(r"[a-fA-F0-9]{32,64}",v): v="https://images.gog-statics.com/"+v+".jpg"
    if v.startswith("//"): v="https:"+v
    v=v.replace("{formatter}", "1920x1080").replace("{width}", "1920").replace("{height}", "1080")
    if v.endswith(".jpg") is False and re.search(r"\.jpg$",v) is None and "gog-statics.com" in v and re.search(r"_[a-f0-9]{32}$",v): v += ".jpg"
    if re.search(r"/[a-fA-F0-9]{32,64}$",v): v += ".jpg"
    try:
        p=urllib.parse.urlsplit(v)
        if p.scheme=="https" and not p.username and not p.password and p.hostname and (p.hostname.endswith(".gog.com") or p.hostname.endswith(".gog-statics.com") or p.hostname.endswith(".gogstatic.com") or p.hostname.endswith(".epicgames.com") or p.hostname.endswith(".epicgames.dev") or p.hostname.endswith(".akamaized.net")):
            return v
    except ValueError: pass
    return None

def _epic_page(data, title):
    # Catalog mappings are preferable to guessed slugs from game names.
    slugs=[]
    for item in (data.get("catalogNs",{}) or {}).get("mappings",[]) + (data.get("offerMappings") or []):
        if isinstance(item,dict): slugs.append(item.get("pageSlug"))
    slugs.extend([data.get("productSlug"),data.get("urlSlug")])
    slug=next((x for x in slugs if isinstance(x,str) and re.fullmatch(r"[a-zA-Z0-9_-]+",x)),None)
    result={}
    if not slug:
        if title: result["url"]="https://store.epicgames.com/en-US/browse?"+urllib.parse.urlencode({"q":title})
        return result
    url="https://store.epicgames.com/en-US/p/"+slug
    result["url"]=url

    return result

def _norm(value):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFKC",str(value)).casefold() if c.isalnum())

def _steam_epic_media(steam,title):
    key=_norm(title)
    if not key or not steam: return {}
    with _EPIC_LOCK:
        cached=_EPIC_CACHE.get(key)
        if cached and time.monotonic()<cached[0]: return cached[1]
    result=steam.lookup_title(title,transport=steam.system_curl)
    with _EPIC_LOCK:
        ttl=3600 if result.get("description") and result.get("screenshots") else 120
        if len(_EPIC_CACHE)>=128: _EPIC_CACHE.pop(next(iter(_EPIC_CACHE)))
        _EPIC_CACHE[key]=(time.monotonic()+ttl,result)
        return result

def _public_catalog(query):
    req=urllib.request.Request("https://catalog.gog.com/v1/catalog?"+query,headers={"Accept":"application/json","User-Agent":"MorphUI/0.1"})
    with urllib.request.urlopen(req,timeout=5) as response:
        payload=response.read(3000001)
    if len(payload)>3000000: raise ValueError("Catalog response too large")
    return json.loads(payload)

def _catalog_images(steam,title,read=_public_catalog):
    if not title or not hasattr(steam,"match_media"): return []
    query=urllib.parse.urlencode({"query":"like:"+steam.base_title(title),"limit":20,"countryCode":"US","locale":"en-US","currencyCode":"USD"})
    catalog=read(query)
    rows=catalog.get("products") or catalog.get("items") or []
    candidates=[{"name":r.get("title"),"id":i+1} for i,r in enumerate(rows) if isinstance(r,dict) and r.get("productType","game") in ("game","GAME")]
    index=steam.match_media(candidates,title)
    if not index: return []
    return [url for item in rows[index-1].get("screenshots") or [] if (url:=_image(item))][:12]

def lookup(provider, account, product, gog, installer, epic, achievements, steam=None):
    out={"description":"","screenshots":[]}
    title=""
    try:
        if provider=="gog":
            installer._account_and_game(gog,account,product)
            title=next((x.get("title","") for x in gog.library(account).get("games",[]) if isinstance(x,dict) and str(x.get("id"))==product),"")
            data=gog._http_json("https://api.gog.com/products/"+product+"?locale=en-US&expand=description,screenshots")
            if str(data.get("id"))!=product: raise ValueError("Product mismatch")
            title=data.get("title") or title
            desc=data.get("description",{})
            out["description"]=_text(desc.get("lead") or desc.get("full")) if isinstance(desc,dict) else _text(desc)
            raw=data.get("screenshots",[])
            if isinstance(raw,dict): raw=raw.get("items",[]) or raw.get("screenshots",[])
            out["screenshots"]=[v for x in raw if (v:=_image(x))][:12] if isinstance(raw,list) else []
            if not out["screenshots"]:
                media=data.get("media",{})
                raw=media.get("screenshots",[]) if isinstance(media,dict) else []
                out["screenshots"]=[v for x in raw if (v:=_image(x))][:12] if isinstance(raw,list) else []
            slug=data.get("slug","")
            if isinstance(slug,str) and re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,199}",slug): out["url"]="https://www.gog.com/en/game/"+slug
            out["ach"]=achievements.get_summary(gog,installer,account,product)
        elif provider=="epic":
            row=next((x for x in epic.library(account).get("games",[]) if isinstance(x,dict) and (x.get("app_name") or x.get("appName"))==product),{})
            title=row.get("app_title") or row.get("title") or ""
            data=row.get("metadata") or {}
            title=title or data.get("title","")
            out["description"]=_text(data.get("longDescription") or data.get("description"))
            if out["description"].casefold().strip()==title.casefold().strip(): out["description"]=""
            out["screenshots"]=[v for x in (data.get("keyImages") or row.get("keyImages") or []) if isinstance(x,dict) and "screenshot" in str(x.get("type","")).lower() and (v:=_image(x))][:12]
            for item in (data.get("screenshots") or row.get("screenshots") or []):
                image=_image(item)
                if image and image not in out["screenshots"]: out["screenshots"].append(image)
            out["screenshots"]=out["screenshots"][:12]
            catalog=_steam_epic_media(steam,title)
            if catalog.get("description"): out["description"]=catalog["description"]
            if catalog.get("screenshots"):
                out["screenshots"]=catalog["screenshots"]
                out["media_source"]="Steam"
            if not out["screenshots"] and title:
                try:
                    out["screenshots"]=_catalog_images(steam,title)
                    if out["screenshots"]: out["media_source"]="GOG catalog"
                except (OSError,ValueError,TypeError,AttributeError,RuntimeError): pass
            page=_epic_page(data,title)
            if page.get("url"): out["url"]=page["url"]
            if len(page.get("description",""))>len(out["description"]): out["description"]=page["description"]
    except Exception as exc:
        logging.getLogger("MorphUI").warning("External %s metadata: %s",provider,type(exc).__name__)
    if provider=="gog" and title and not out["screenshots"]:
        try:
            query=urllib.parse.urlencode({"query":"like:"+title,"limit":48,"countryCode":"US","locale":"en-US","currencyCode":"USD"})
            catalog=_public_catalog(query)
            rows=catalog.get("products",[]) or catalog.get("items",[])
            for row in rows:
                if isinstance(row,dict) and str(row.get("id") or row.get("externalProductId"))==product:
                    out["screenshots"]=[v for x in row.get("screenshots",[]) if (v:=_image(x))][:12]
                    if out["screenshots"]: out["media_source"]="GOG catalog"
                    break
        except Exception: pass
    if provider!="epic" and steam and title and (not out["screenshots"] or not out["description"]):
        fallback=steam.lookup_title(title)
        if not out["screenshots"] and fallback.get("screenshots"):
            out["screenshots"]=fallback["screenshots"]
            out["media_source"]="Steam"
        if not out["description"]: out["description"]=fallback.get("description","")
    if provider=="epic":
        logging.getLogger("MorphUI").info("Epic media result: description=%s screenshots=%d",bool(out["description"]),len(out["screenshots"]))
    return out

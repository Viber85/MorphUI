import re
import html
import urllib.parse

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
            row=next((x for x in epic.library(account).get("games",[]) if isinstance(x,dict) and x.get("app_name")==product),{})
            title=row.get("app_title") or row.get("title") or ""
            data=row.get("metadata",{})
            out["description"]=_text(data.get("longDescription") or data.get("description"))
            if out["description"].casefold().strip()==title.casefold().strip(): out["description"]=""
            out["screenshots"]=[v for x in data.get("keyImages",[]) if isinstance(x,dict) and "screenshot" in str(x.get("type","")).lower() and (v:=_image(x))][:12]
            slug=data.get("productSlug") or data.get("urlSlug")
            if isinstance(slug,str) and re.fullmatch(r"[a-zA-Z0-9_-]+",slug): out["url"]="https://store.epicgames.com/en-US/p/"+slug
    except Exception: pass
    if provider=="gog" and title and not out["screenshots"]:
        try:
            query=urllib.parse.urlencode({"query":"like:"+title,"limit":48,"countryCode":"US","locale":"en-US","currencyCode":"USD"})
            catalog=gog._http_json("https://catalog.gog.com/v1/catalog?"+query)
            rows=catalog.get("products",[]) or catalog.get("items",[])
            for row in rows:
                if isinstance(row,dict) and str(row.get("id") or row.get("externalProductId"))==product:
                    out["screenshots"]=[v for x in row.get("screenshots",[]) if (v:=_image(x))][:12]
                    if out["screenshots"]: out["media_source"]="GOG catalog"
                    break
        except Exception: pass
    if steam and title and (not out["screenshots"] or not out["description"]):
        fallback=steam.lookup_title(title)
        if not out["screenshots"] and fallback.get("screenshots"):
            out["screenshots"]=fallback["screenshots"]
            out["media_source"]="Steam"
        if not out["description"]: out["description"]=fallback.get("description","")
    return out

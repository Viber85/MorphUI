import re
import html
import urllib.parse
import json
import logging
import urllib.request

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
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0","Accept-Language":"en-US,en;q=0.9"})
        with urllib.request.urlopen(req,timeout=8) as response:
            raw=response.read(5000001)
        if len(raw)>5000000: return result
        from html.parser import HTMLParser
        class Page(HTMLParser):
            def handle_starttag(self,tag,attrs):
                a=dict(attrs)
                if tag=="meta" and a.get("property")=="og:description":
                    desc=_text(a.get("content"))
                    if len(desc)>len(result.get("description","")) and desc.casefold()!=title.casefold(): result["description"]=desc
        Page().feed(raw.decode("utf-8",errors="replace"))
    except Exception as exc:
        logging.getLogger("MorphUI").warning("Epic public page metadata: %s",type(exc).__name__)
    return result

def _norm(value):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFKC",str(value)).casefold() if c.isalnum())

def _epic_catalog(data,title):
    namespace=data.get("namespace")
    if not isinstance(namespace,str) or not re.fullmatch(r"[a-zA-Z0-9_-]{1,128}",namespace):
        return {}
    query="""query MorphMedia($ns:String,$country:String!,$locale:String){
      Catalog{searchStore(namespace:$ns,country:$country,locale:$locale,count:40){
        elements{title description keyImages{type url} items{id} namespace}
      }}
    }"""
    params=urllib.parse.urlencode({"query":query,"variables":json.dumps({"ns":namespace,"country":"US","locale":"en-US"})})
    req=urllib.request.Request("https://store.epicgames.com/graphql?"+params,headers={"User-Agent":"Mozilla/5.0","Accept":"application/json"})
    try:
        with urllib.request.urlopen(req,timeout=8) as response:
            payload=json.loads(response.read(3000001))
        rows=payload.get("data",{}).get("Catalog",{}).get("searchStore",{}).get("elements",[])
        matches=[row for row in rows if isinstance(row,dict) and row.get("namespace")==namespace and _norm(row.get("title",""))==_norm(title)]
        itemid=data.get("id")
        exact=[row for row in matches if itemid and any(x.get("id")==itemid for x in row.get("items",[]) if isinstance(x,dict))]
        selected=exact or matches
        if len(selected)!=1: return {}
        row=selected[0]
        desc=_text(row.get("description"))
        images=[v for x in row.get("keyImages",[]) if isinstance(x,dict) and "screenshot" in str(x.get("type","")).lower() and (v:=_image(x))]
        return {"description":desc if _norm(desc)!=_norm(title) else "", "screenshots":list(dict.fromkeys(images))[:12]}
    except Exception as exc:
        logging.getLogger("MorphUI").warning("Epic catalog metadata: %s",type(exc).__name__)
        return {}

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
            catalog=_epic_catalog(data,title)
            if catalog.get("description"): out["description"]=catalog["description"]
            if catalog.get("screenshots"): out["screenshots"]=catalog["screenshots"]
            page=_epic_page(data,title)
            if page.get("url"): out["url"]=page["url"]
            if len(page.get("description",""))>len(out["description"]): out["description"]=page["description"]
    except Exception as exc:
        logging.getLogger("MorphUI").warning("External %s metadata: %s",provider,type(exc).__name__)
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
    if provider=="epic":
        logging.getLogger("MorphUI").info("Epic media result: description=%s screenshots=%d",bool(out["description"]),len(out["screenshots"]))
    return out

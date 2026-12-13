import json
import os
import re
import tempfile
from pathlib import Path

BUILTINS=[("AllGames","All Games","all"),("Installed","Installed","installed"),("Steam","Steam","steam"),("NonSteam","Non-Steam","nonsteam"),("GOG","GOG","gog"),("Favorites","Favorites","favorites"),("Epic","Epic","epic")]
RULES={"installed","not-installed","steam","nonsteam","gog","epic","favorites","not-favorites","played"}
def defaults():
    return [dict(id=i,title=t,position=p,visible=True,showOnHome=True,kind=k,filter=k) for p,(i,t,k) in enumerate(BUILTINS)]
def validate(tabs):
    if not isinstance(tabs,list) or not 7<=len(tabs)<=40: raise ValueError("Invalid tab count")
    built={i:k for i,t,k in BUILTINS}
    seen=set(); result=[]
    for row in tabs:
        if not isinstance(row,dict): raise ValueError("Invalid tab")
        i=row.get("id"); title=row.get("title"); kind=row.get("kind"); f=row.get("filter")
        if not isinstance(i,str) or not (i in built or re.fullmatch(r"custom-[a-z0-9-]{4,50}",i)) or i in seen: raise ValueError("Invalid tab ID")
        if not isinstance(title,str) or not 1<=len(title.strip())<=45 or any(ord(c)<32 for c in title): raise ValueError("Invalid name")
        if type(row.get("visible")) is not bool or type(row.get("position")) is not int or not 0<=row["position"]<40: raise ValueError("Invalid tab order")
        if type(row.get("showOnHome", True)) is not bool: raise ValueError("Invalid Home visibility")
        if kind!=built.get(i,"custom") or not isinstance(f,str) or f not in RULES|{"all"}: raise ValueError("Invalid filter")
        mode=row.get("mode","smart"); join=row.get("ruleJoin","all"); rules=row.get("rules",[])
        if mode not in ("smart","manual") or join not in ("all","any") or not isinstance(rules,list) or len(rules)>len(RULES): raise ValueError("Invalid rules")
        if any(not isinstance(x,dict) or set(x)!={"type"} or not isinstance(x["type"],str) or x["type"] not in RULES for x in rules): raise ValueError("Invalid rule")
        if len({x["type"] for x in rules})!=len(rules): raise ValueError("Duplicate rule")
        groups=[]
        for key in ("members","forceInclude","forceExclude"):
            values=row.get(key,[])
            if not isinstance(values,list) or len(values)>2000 or any(not isinstance(x,str) or not re.fullmatch(r"(?:steam:[1-9][0-9]{0,15}|(?:gog|epic):[A-Za-z0-9_.-]{1,160})",x) for x in values) or len(set(values))!=len(values): raise ValueError("Invalid game identity")
            groups.append(values)
        if set(groups[1])&set(groups[2]): raise ValueError("Conflicting exceptions")
        if i in built and (f!=kind or mode!="smart" or join!="all" or rules or any(groups)): raise ValueError("Invalid built-in tab")
        seen.add(i); result.append(dict(id=i,title=title.strip(),position=row["position"],visible=row["visible"],showOnHome=row.get("showOnHome",True),kind=kind,filter=f,mode=mode,ruleJoin=join,rules=rules,members=groups[0],forceInclude=groups[1],forceExclude=groups[2]))
        if "carouselSort" in row:
            if row["carouselSort"] not in ("alphabetical","alphabetical-desc","recent","most-played","least-played","installed"):
                raise ValueError("Invalid carousel order")
            result[-1]["carouselSort"] = row["carouselSort"]
    if not set(built)<=seen or not any(x["visible"] for x in result) or len({x["position"] for x in result})!=len(result): raise ValueError("Invalid tab layout")
    if not any(x["visible"] and x["showOnHome"] for x in result): raise ValueError("At least one tab must remain visible on Home")
    result.sort(key=lambda x:x["position"])
    for p,x in enumerate(result): x["position"]=p
    return result
def path(account):
    if not isinstance(account,str) or not re.fullmatch(r"[1-9][0-9]{0,11}",account): raise ValueError("Steam account unavailable")
    root=os.environ.get("DECKY_PLUGIN_SETTINGS_DIR")
    if not root: raise ValueError("Settings unavailable")
    return Path(root)/("tabs-"+account+".json")
def load(account):
    try:
        p=path(account)
        try: return {"ok":True,"tabs":validate(json.loads(p.read_text()))}
        except FileNotFoundError: return {"ok":True,"tabs":defaults()}
    except (OSError,ValueError,TypeError) as e: return {"ok":False,"reason":str(e)[:120]}
def save(account,tabs):
    try:
        p=path(account); rows=validate(tabs); p.parent.mkdir(parents=True,exist_ok=True)
        fd,tmp=tempfile.mkstemp(dir=p.parent,prefix=".tabs-")
        try:
            with os.fdopen(fd,"w") as stream: json.dump(rows,stream)
            os.replace(tmp,p)
        finally:
            if os.path.exists(tmp): os.unlink(tmp)
        return {"ok":True,"tabs":rows}
    except (OSError,ValueError,TypeError) as e: return {"ok":False,"reason":str(e)[:120]}

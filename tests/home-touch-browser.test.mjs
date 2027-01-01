import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import ts from "typescript";

const chrome=process.env.MORPH_CHROME_BIN||["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(existsSync);
const read=name=>readFileSync(new URL("../src/"+name,import.meta.url),"utf8");
const home=process.env.MORPH_HOME_SOURCE?readFileSync(process.env.MORPH_HOME_SOURCE,"utf8"):read("Home.tsx");
test("The Home input router registers on its own root, not Steam's window",()=>{
 const effect=home.slice(home.indexOf("const tabTapAction"),home.indexOf("function focusPoint"));
 assert.match(effect,/return bindHomeTouchListeners\(el,listeners,abandon\)/);
 assert.doesNotMatch(effect,/(?:window|win|doc|document)\.addEventListener/);
});

test("Power, Decky update, native context menus and foreign portals retain touch", {skip:!chrome,timeout:30000},()=>{
 const dir=mkdtempSync(join(tmpdir(),"morph-touch-browser-"));
 try{
  // Exercise the real Home effect (geometry + gesture lifecycle), not a
  // duplicate of it. Only React state setters and unrelated page actions
  // are stubbed. All hit-testing and event dispatch happen in Chromium.
  const start=home.indexOf(" useEffect(()=>{",home.indexOf("const tabTapAction"));
  const bodyStart=home.indexOf("  const el=root.current",start);
  const bodyEnd=home.indexOf(" },[]);",bodyStart);
  assert.ok(start>=0&&bodyStart>=0&&bodyEnd>bodyStart);
  const transpile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}}).outputText;
  const boundary=transpile(read("homeTouchBoundary.ts")).replace(/\bexport /g,"");
  const effect=transpile(`function install(){${home.slice(bodyStart,bodyEnd)}}`);
  const tap=transpile(read("completedCore.ts").match(/export function isControlTap\([\s\S]+?\n\}/)[0]).replace("export ","");
  const html=`<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box}body{margin:0}.morph-home{position:relative;width:800px;height:500px;background:#111}
    .morph-header{position:absolute;inset:0 0 auto;height:50px}.morph-tab-viewport{width:200px;height:50px}
    .morph-feature,.morph-download-page{position:absolute;left:0;top:50px;width:800px;height:450px}
    #game,#download{position:absolute;left:190px;top:90px;width:170px;height:80px}
    #tab{width:100px;height:40px}.foreign{position:absolute;left:190px;top:140px;width:170px;height:80px;z-index:99;background:white}
    .foreign button{width:100%;height:100%}.morph-shot-viewer{position:absolute;inset:0;z-index:20;background:#222}
  </style><div class="morph-home" id="home"><header class="morph-header"><div class="morph-tab-viewport"><button id="tab" data-morph-zone="filter" data-morph-index="0">Tab</button></div></header>
  <div class="morph-main"><div class="morph-feature"><button id="game" data-morph-zone="action" data-morph-index="0">Game</button></div></div></div><pre id="result">RUNNING</pre>
  <script>
  window.onerror=(message)=>{document.querySelector("#result").textContent="ERROR: "+message};
  ${boundary}\n${tap}\n${effect}
  const root={current:document.getElementById("home")};
  const adjustingCrop={current:false},appearancePicker={current:false},activityDialog={current:false},completedDialog={current:false},appearanceInput={current:null};
  let homeActions=0,tabActions=0,viewerActions=0,downloadActions=0,reset=0;
  const completedTouchActions={current:new Map([["action:0",()=>homeActions++],["viewer",()=>viewerActions++],["integration:0",()=>downloadActions++]])};
  const tabTapAction={current:()=>tabActions++},completedAlphabetAction={current:()=>{}},
  dataSwipeAction={current:()=>{}},setCompletedPreview=()=>reset++,setRequest=()=>{},dataSwipeWidth=()=>100;
  const check=(condition,label)=>{if(!condition)throw Error(label)};
  const at=(x,y)=>document.elementFromPoint(x,y);
  function pointer(target,type,x,y){const e=new PointerEvent(type,{bubbles:true,cancelable:true,isPrimary:true,button:0,pointerId:1,pointerType:"mouse",clientX:x,clientY:y});target.dispatchEvent(e);return e.defaultPrevented}
  function mouse(target,type,x,y){const e=new MouseEvent(type,{bubbles:true,cancelable:true,button:0,detail:1,clientX:x,clientY:y});target.dispatchEvent(e);return e.defaultPrevented}
  function touch(target,type,x,y){const t=new Touch({identifier:4,target,clientX:x,clientY:y});const e=new TouchEvent(type,{bubbles:true,cancelable:true,changedTouches:[t],touches:type==="touchstart"||type==="touchmove"?[t]:[]});target.dispatchEvent(e);return e.defaultPrevented}
  function native(label,parent=document.body,attributes={}){
   const el=document.createElement("section");el.className="foreign "+(attributes.className||"");for(const [k,v] of Object.entries(attributes))if(k!=="className")el.setAttribute(k,v);
   const button=document.createElement("button");button.textContent=label;el.append(button);parent.append(el);
   let count=0;button.onclick=()=>count++;check(at(240,170)===button,label+" paints above Home");
   check(!touch(button,"touchstart",240,170)&&!touch(button,"touchend",240,170),label+" touch not canceled");
   check(!pointer(button,"pointerdown",240,170)&&!pointer(button,"pointerup",240,170),label+" pointer not canceled");
   check(!mouse(button,"mousedown",240,170)&&!mouse(button,"mouseup",240,170)&&!mouse(button,"click",240,170),label+" mouse not canceled");
   check(count===1,label+" click reached native action");el.remove();
  }
  try{
   const dispose=install();
   // First reproduce a Morph-owned tap. Immediately opening a native menu at the
   // same coordinates must not be swallowed by the 650 ms recent-tap guard.
   const game=at(240,170);check(touch(game,"touchstart",240,170)&&touch(game,"touchend",240,170),"Morph touch handled");check(homeActions===1,"Morph action once");
   native("Steam Power",document.body,{role:"dialog","aria-modal":"true"});
   native("Claw Metrics update",document.body,{className:"steam_QuickAccess_abcd"});
   native("Native context menu",document.body,{role:"menu"});
   native("Unknown external Steam layer");
   native("Foreign portal inside home",root.current,{className:"steam_ModalPosition_abcd"});
   check(homeActions===1,"Native gestures must not activate underlying Morph action");
   const tab=at(30,20);check(pointer(tab,"pointerdown",30,20)&&pointer(tab,"pointerup",30,20),"Morph tab pointer");check(tabActions===1,"Tab action once");
   // A modal can be inserted during an already captured pointer sequence.
   check(pointer(game,"pointerdown",240,170),"Home begins gesture");
   const cover=document.createElement("div");cover.className="foreign";document.body.append(cover);
   check(!pointer(game,"pointerup",240,170),"Capture ending over native layer is not prevented");
   cover.remove();check(homeActions===1,"Abandoned gesture never fires Home action");
   check(pointer(game,"pointerdown",240,170)&&pointer(game,"pointerup",240,170),"Home resumes after native closes");
   check(homeActions===2,"Home resumed action");
   const view=document.createElement("div");view.className="morph-shot-viewer";view.setAttribute("role","dialog");root.current.append(view);
   check(touch(view,"touchstart",240,170)&&touch(view,"touchend",240,170),"Own Morph dialog remains interactive");check(viewerActions===1,"Own dialog action");view.remove();
   root.current.querySelector(".morph-main").style.display="none";
   const downloads=document.createElement("section");downloads.className="morph-download-page";downloads.innerHTML='<header><button id="download" data-morph-zone="integration" data-morph-index="0">Download Options</button></header>';root.current.append(downloads);
   const download=at(240,170);check(touch(download,"touchstart",240,170)&&touch(download,"touchend",240,170),"Morph Downloads header remains interactive");check(downloadActions===1,"Downloads action");
   native("Decky update over Downloads",document.body,{role:"dialog"});
   check(downloadActions===1,"No download click through");
   dispose();check(!touch(download,"touchstart",240,170)&&!touch(download,"touchend",240,170),"Cleanup removes routing");
   document.querySelector("#result").textContent="PASS";
  }catch(e){document.querySelector("#result").textContent="FAIL: "+e.message;}
  </script>`;
  const path=join(dir,"test.html");writeFileSync(path,html);
  const result=spawnSync(chrome,["--headless","--disable-gpu","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--no-first-run","--window-size=1280,800","--user-data-dir="+join(dir,"profile"),"--dump-dom","file://"+path],{encoding:"utf8",timeout:25000,maxBuffer:2*1024*1024});
  assert.equal(result.status,0,result.stderr||String(result.error));
  assert.equal(result.stdout.match(/<pre id="result">([^<]*)<\/pre>/)?.[1],"PASS");
 }finally{rmSync(dir,{recursive:true,force:true});}
});

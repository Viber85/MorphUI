import test from "node:test";
import assert from "node:assert/strict";
import {resolveNativeMenu,resolveMenuOpener,matchesOverview,validAppId} from "../src/nativeGameMenuCore.ts";

class LibraryContextMenu {
 AddToNewCollection(){}
 AddToFavorites(){}
 BuildManageSubmenu(){}
}
function render(p){return jsx(LibraryContextMenu,{...p,navigator:nav,instance:menu});}
function options(){return {bFitToWindow:true,strClassName:"LibraryContextMenu"};}
function unrelated(p){return jsx(Other,{...p,navigator:nav,instance:menu});}
function lookup(scope){return p=>Object.values(scope).some(p)?scope:undefined;}

test("Vite scope selects the wrapper referencing the native class even with other menu wrappers",()=>{
 const r=resolveNativeMenu({findModuleScopeByVar:lookup({LibraryContextMenu,render,unrelated,options})});
 assert.equal(r.render,render);assert.equal(r.options,options);assert.equal(r.source,"vite class scope");
});
test("Vite can discover the actual wrapper when the options factory is not exposed",()=>{
 const r=resolveNativeMenu({findModuleScopeByVar:lookup({LibraryContextMenu,render,unrelated})});
 assert.equal(r.render,render);assert.equal(r.options,undefined);
});
test("legacy exports still resolve without the class being exported",()=>{
 const r=resolveNativeMenu({findModuleByExport:lookup({render,options})});
 assert.equal(r.render,render);assert.equal(r.source,"module exports");
});
test("ambiguous unrelated wrappers are rejected; delayed discovery can retry",()=>{
 let scope={render,options,unrelated};
 const runtime={findModuleByExport:p=>lookup(scope)(p)};
 assert.equal(resolveNativeMenu(runtime),undefined);
 scope={render,options};assert.equal(resolveNativeMenu(runtime).render,render);
});
test("a throwing scope search and a throwing getter do not block legacy discovery",()=>{
 const scope={render,options,get inaccessible(){throw Error("getter");}};
 assert.equal(resolveNativeMenu({findModuleScopeByVar:()=>{throw Error("old");},findModuleByExport:()=>scope}).render,render);
});
test("findVar only runtimes can locate the class and its wrapper",()=>{
 const r=resolveNativeMenu({findVar:p=>[unrelated,LibraryContextMenu,render,options].find(p)});
 assert.equal(r.render,render);assert.equal(r.source,"vite class reference");
});
test("supports Decky menu host and lazily discovered Steam host",()=>{
 function open(a,b,c){return GetContextMenuManagerFromWindow(b).CreateContextMenuInstance(a,c);}
 assert.equal(resolveMenuOpener({showContextMenu:open}),open);
 assert.equal(resolveMenuOpener({findVar:p=>[render,open].find(p)}),open);
 assert.equal(resolveMenuOpener({}),undefined);
});
test("validates Steam app ids and signed shortcut overviews",()=>{
 assert.equal(validAppId(42),true);
 assert.equal(validAppId(-1),false);
 assert.equal(validAppId(2**32),false);
 assert.equal(matchesOverview({appid:-123},(-123)>>>0),true);
 assert.equal(matchesOverview({appid:43},42),false);
 assert.equal(matchesOverview(null,42),false);
});

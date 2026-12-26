import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {HOME_CSS} from "../src/homeStyle.ts";
const home=readFileSync(new URL("../src/Home.tsx",import.meta.url),"utf8");

const page=readFileSync(new URL("../src/pages/CompletedGamesPage.tsx",import.meta.url),"utf8");

test("Add games shares the archive row and artwork styling with aligned sticky column labels",()=>{
 assert.match(page,/morph-completed-picker-columns" aria-hidden="true"><span>Game<\/span><span>Source<\/span><span>Status<\/span><span>Select<\/span>/);
 assert.match(page,/morph-completed-picker-source">\{sourceLabel\(gameSource\(g\)\)\}/);
 assert.match(page,/morph-completed-picker-status">\{g.installed\?"Installed":"Not installed"\}/);
 assert.match(HOME_CSS,/:is\(\.morph-completed-archive,\.morph-completed-picker-list\) :is\(\.morph-completed-archive-row,\.morph-completed-list-row\)\{height:clamp\(56px,10.15vh,84px\)/);
 assert.match(HOME_CSS,/\.morph-completed-columns\{[^}]*position:sticky;top:0/);
});

test("Home, activity periods and picker filters all bind the same tab animation",()=>{
 assert.match(home,/querySelectorAll<HTMLElement>\("\.morph-filters,\.morph-activity-periods,\.morph-completed-segments"\),bindTabLine/);
 assert.match(home,/\{isMenuTab&&<span className="morph-tab-line"/);
 assert.match(home,/focus.zone==="activityPeriod"\?focus.index:periods.indexOf\(activity.pref.period\)/);
});

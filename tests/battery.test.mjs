import test from "node:test";
import assert from "node:assert/strict";
import {batteryColor,batteryLevel} from "../src/batteryCore.ts";
test("battery thresholds",()=>{for(const [p,c] of [[100,"#42c76a"],[71,"#42c76a"],[70,"#eac54b"],[50,"#eac54b"],[31,"#eac54b"],[30,"#f59e42"],[11,"#f59e42"],[10,"#ef4444"],[0,"#ef4444"]])assert.equal(batteryColor(p),c);});
test("battery level clamps",()=>{assert.equal(batteryLevel(-3),0);assert.equal(batteryLevel(105),100);assert.equal(batteryLevel(50),50);});

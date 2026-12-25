import {test} from "node:test";
import assert from "node:assert/strict";
import {integrationMove} from "../src/navigation.ts";
test("Morph integration navigation stays within the page and rail",()=>{
 assert.deepEqual(integrationMove({zone:"rail",index:5},"right"),{zone:"integration",index:0});
 assert.deepEqual(integrationMove({zone:"integration",index:1},"left"),{zone:"rail",index:5});
 assert.deepEqual(integrationMove({zone:"integration",index:2},"down"),{zone:"integration",index:2});
 assert.deepEqual(integrationMove({zone:"rail",index:5},"down"),{zone:"rail",index:6});
});

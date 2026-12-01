import test from "node:test";
import assert from "node:assert/strict";
import { CHARACTER_SKILLS,getCharacterSkill,routeSkill } from "./characterSkills.ts";
test("all five roles have distinct skill shapes and travel effects",()=>{
 const all=Object.values(CHARACTER_SKILLS);
 assert.equal(all.length,5);
 assert.equal(new Set(all.map(x=>x.shape)).size,5);
 assert.equal(new Set(all.map(x=>x.travel)).size,5);
 for(const role of Object.keys(CHARACTER_SKILLS)){
  assert.notEqual(getCharacterSkill(role,"tap").label,getCharacterSkill(role,"tap",true).label);
  assert.notEqual(getCharacterSkill(role,"book").label,getCharacterSkill(role,"success").label);
 }
});
test("unknown role is safe and routes retain learning semantics",()=>{
 assert.equal(getCharacterSkill("unknown","tap").role,"knight");
 assert.equal(routeSkill("/learning/explore"),"book");
 assert.equal(routeSkill("/learning/listening/example"),"listen");
 assert.equal(routeSkill("/learning/speaking"),"speak");
});

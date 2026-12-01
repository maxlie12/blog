import test from "node:test";
import assert from "node:assert/strict";
import { FX_KINDS,FX_THEME,isFxKind,scoreFx } from "./learningFx.ts";
test("learning FX covers all semantic actions with bounded particle budgets",()=>{
 assert.equal(new Set(FX_KINDS).size,12);
 for(const kind of FX_KINDS){assert.ok(isFxKind(kind));assert.ok(FX_THEME[kind].count<=18);assert.ok(FX_THEME[kind].notes.every(n=>n>=0&&n<=127));}
 assert.equal(isFxKind("result"),false);
 assert.equal(isFxKind(null),false);
});
test("graded results are based on score and never celebrate low scores",()=>{
 assert.equal(scoreFx(1),"success");
 assert.equal(scoreFx(.8),"success");
 assert.equal(scoreFx(.79),"retry");
 assert.equal(scoreFx(NaN),"retry");
});
test("listening and speaking feedback have no competing notes",()=>{
 assert.equal(FX_THEME.listen.notes.length,0);
 assert.equal(FX_THEME.speak.notes.length,0);
});

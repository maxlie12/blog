import test from "node:test";
import assert from "node:assert/strict";
import { PIXEL_TRACKS, parsePixelAudio } from "./pixelAudio.ts";
test("four unique local pixel soundtracks have valid tempo and notes",()=>{
 assert.equal(PIXEL_TRACKS.length,4);
 assert.equal(new Set(PIXEL_TRACKS.map(t=>t.id)).size,4);
 for(const t of PIXEL_TRACKS){
  assert.ok(t.bpm>=60&&t.bpm<=90);
  assert.equal(t.chords.length,4);
  assert.equal(t.melody.length,8);
  for(const n of [...t.melody,...t.chords.flat()])assert.ok(n>=0&&n<=127);
 }
});
test("sound preferences are opt-in, bounded and robust to corrupt storage",()=>{
 assert.deepEqual(parsePixelAudio(null),{track:"rain",volume:.25,fx:false});
 assert.deepEqual(parsePixelAudio("{"),parsePixelAudio(null));
 assert.deepEqual(parsePixelAudio(JSON.stringify({track:"unknown",volume:3,fx:true})),{track:"rain",volume:1,fx:true});
 assert.deepEqual(parsePixelAudio(JSON.stringify({track:"moon",volume:-1,fx:"yes"})),{track:"moon",volume:0,fx:false});
});

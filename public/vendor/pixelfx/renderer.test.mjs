import {test} from "node:test";
import assert from "node:assert/strict";
import {createFrame,clearFrame,createFx,composite} from "./src/core/index.js";
import {effects,demoKinds} from "./effects.js";
test("eight independent upstream effects, bounded duration and visible transparent frames",()=>{
 assert.equal(new Set(Object.values(effects).map(x=>x.mod)).size,8);
 assert.equal(demoKinds.length,8);
 for(const [kind,{mod,options,duration=mod.meta.duration}] of Object.entries(effects)){
  assert.ok(duration>0&&duration<=3.3,kind);
  const [w,h]=mod.meta.size,f=createFrame(w,h),rgba=new Uint8ClampedArray(w*h*4);
  const fx=createFx(mod,{...options,x:mod.meta.origin[0],y:mod.meta.origin[1],light:.35});
  let visible=false,transparent=false;
  for(let i=0;i<Math.ceil(duration*30);i++){
   fx.update(1/30);clearFrame(f);fx.draw(f);composite(f,rgba,null,.55);
   if(i%5===0){visible ||= rgba.some((v,j)=>j%4===3&&v>0);transparent ||= rgba.some((v,j)=>j%4===3&&v===0);}
  }
  assert.ok(visible&&transparent,kind+" must render visible transparent frames");
  if(!mod.meta.loop){fx.update(.1);assert.equal(fx.done(),true,kind);}
 }
});

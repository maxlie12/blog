import {test} from "node:test";
import assert from "node:assert/strict";
import {createFrame,clearFrame,createFx,composite} from "./src/core/index.js";
import * as collect from "./src/fx/pickups/collect-burst.js";
test("PixelFX produces visible transparent frames and finishes",()=>{
 const [w,h]=collect.meta.size,f=createFrame(w,h),rgba=new Uint8ClampedArray(w*h*4);
 const fx=createFx(collect,{x:collect.meta.origin[0],y:collect.meta.origin[1],light:.35});
 fx.update(.1);clearFrame(f);fx.draw(f);composite(f,rgba,null,.55);
 assert.ok(rgba.some((v,i)=>i%4===3&&v>0));
 assert.ok(rgba.some((v,i)=>i%4===3&&v===0));
 assert.equal(fx.done(),false);fx.update(1.4);assert.equal(fx.done(),true);
});

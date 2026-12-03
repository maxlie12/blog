// PixelFX 0.3.1 — local, decorative feedback only.
import {createFrame,clearFrame,createFx,composite} from "./src/core/index.js";
import * as collect from "./src/fx/pickups/collect-burst.js";
const palettes={
 success:["#16382a","#23634c","#38946d","#61be89","#8be0a7","#b9f4c7","#e2ffe8","#ffffff"],
 complete:["#533512","#80501b","#b5782a","#d9a43d","#f4c95f","#ffe093","#fff1c0","#ffffff"],
 word:["#30234a","#4f3973","#7552a1","#9775ca","#bfa1eb","#d7c2ff","#f0e4ff","#ffffff"],
 save:["#14364b","#235b79","#3688a8","#63b5cf","#8cd7e8","#bceef6","#e2faff","#ffffff"],
};
let active;
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
function allowed(){
 const root=document.querySelector(".learning-arcade"), toggle=document.getElementById("note-pixelfx-toggle");
 return !document.hidden&&!motion.matches&&(!toggle||toggle.checked)&&
 (!root||(root.dataset.motion!=="off"&&root.dataset.studyMode!=="focus"&&root.querySelector(".pixel-fx-settings input")?.checked!==false));
}
function stop(){if(!active)return;cancelAnimationFrame(active.raf);active.canvas.remove();active=null;}
function play({kind,x,y}={}){
 if(!allowed()||!Object.hasOwn(palettes,kind)||!Number.isFinite(x)||!Number.isFinite(y))return false;
 stop();
 const canvas=document.createElement("canvas"),[w,h]=collect.meta.size;
 canvas.width=w;canvas.height=h;canvas.setAttribute("aria-hidden","true");canvas.className="max-pixelfx-canvas";
 Object.assign(canvas.style,{position:"fixed",pointerEvents:"none",zIndex:"60",imageRendering:"pixelated",width:"168px",height:"162px",left:Math.max(84,Math.min(innerWidth-84,x))+"px",top:Math.max(96,Math.min(innerHeight-66,y))+"px",transform:"translate(-50%,-59%)",opacity:".85"});
 const ctx=canvas.getContext("2d");if(!ctx)return false;
 const frame=createFrame(w,h),img=ctx.createImageData(w,h);
 const fx=createFx(collect,{x:collect.meta.origin[0],y:collect.meta.origin[1],palette:palettes[kind],light:.35});
 const state={canvas,raf:0};active=state;document.body.append(canvas);
 const start=performance.now();let last=start;
 function tick(now){
  if(active!==state)return;
  if(!allowed()||now-start>1450){stop();return;}
  try{
   if(now-last>=30){fx.update(Math.min(.067,(now-last)/1000));last=now;clearFrame(frame);fx.draw(frame);composite(frame,img.data,null,.55);ctx.putImageData(img,0,0);if(fx.done()){stop();return;}}
   state.raf=requestAnimationFrame(tick);
  }catch{stop();}
 }
 state.raf=requestAnimationFrame(tick);return true;
}
document.addEventListener("max-pixelfx-play",event=>{try{if(play(event.detail))event.preventDefault();}catch{stop();}});
document.addEventListener("max-pixelfx-stop",stop);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
window.addEventListener("pagehide",stop);
motion.addEventListener?.("change",()=>{if(motion.matches)stop();});

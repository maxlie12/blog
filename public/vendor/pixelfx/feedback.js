// PixelFX 0.3.1 — local, decorative feedback only.
import {createFrame,clearFrame,createFx,composite} from "./src/core/index.js";
import {effects} from "./effects.js";
let active;
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
function allowed(){
 const root=document.querySelector(".learning-arcade"), toggle=document.getElementById("note-pixelfx-toggle");
 return !document.hidden&&!motion.matches&&(!toggle||toggle.checked)&&
 (!root||(root.dataset.motion!=="off"&&root.dataset.studyMode!=="focus"&&root.querySelector(".pixel-fx-settings input")?.checked!==false));
}
function stop(){if(!active)return;cancelAnimationFrame(active.raf);active.canvas.remove();active=null;}
function play({kind,x,y}={}){
 if(!allowed()||!Object.hasOwn(effects,kind)||!Number.isFinite(x)||!Number.isFinite(y))return false;
 stop();
 const {mod,options,duration=mod.meta.duration}=effects[kind];
 const canvas=document.createElement("canvas"),[w,h]=mod.meta.size;
 const scale=Math.min(1.5,300/w,(innerWidth-16)/w,(innerHeight-16)/h);
 if(scale<=0)return false;
 const sw=w*scale,sh=h*scale;
 canvas.width=w;canvas.height=h;canvas.setAttribute("aria-hidden","true");canvas.className="max-pixelfx-canvas";canvas.dataset.effect=kind;
 Object.assign(canvas.style,{position:"fixed",pointerEvents:"none",zIndex:"60",imageRendering:"pixelated",width:sw+"px",height:sh+"px",left:Math.max(sw/2+8,Math.min(innerWidth-sw/2-8,x))+"px",top:Math.max(sh/2+8,Math.min(innerHeight-sh/2-8,y))+"px",transform:"translate(-50%,-50%)",opacity:".85"});
 const ctx=canvas.getContext("2d");if(!ctx)return false;
 const frame=createFrame(w,h),img=ctx.createImageData(w,h);
 const fx=createFx(mod,{...options,x:mod.meta.origin[0],y:mod.meta.origin[1],light:.35});
 const state={canvas,raf:0};active=state;document.body.append(canvas);
 const start=performance.now();let last=start;
 function tick(now){
  if(active!==state)return;
  const elapsed=(now-start)/1000;
  if(!allowed()||elapsed>=duration+.1){stop();return;}
  try{
   if(now-last>=30){fx.update(Math.min(.067,(now-last)/1000));last=now;clearFrame(frame);fx.draw(frame);composite(frame,img.data,null,.55);ctx.putImageData(img,0,0);if(mod.meta.loop)canvas.style.opacity=String(.85*Math.min(1,Math.max(0,(duration-elapsed)/.25)));if(fx.done()){stop();return;}}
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

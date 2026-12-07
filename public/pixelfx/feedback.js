// PixelFX 0.3.1 — local, decorative feedback only.
import {createFrame,clearFrame,createFx,composite} from "./src/core/index.js";
import {effects} from "./effects.js";
import {catalog, loadEffect} from "./catalog.js";
let active;
let request = 0;
const rotation = new Map();
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
function allowed(){
 const root=document.querySelector(".learning-arcade"), toggle=document.getElementById("note-pixelfx-toggle");
 return document.documentElement.dataset.deskMotion!=="off"&&!document.hidden&&!motion.matches&&(!toggle||toggle.checked)&&
 (!root||(root.dataset.motion!=="off"&&root.dataset.studyMode!=="focus"&&root.querySelector(".pixel-fx-settings input")?.checked!==false));
}
function stop(){if(!active)return;cancelAnimationFrame(active.raf);active.canvas.remove();active=null;}
function play({kind,x,y}={}, entry=Object.hasOwn(effects,kind)?effects[kind]:null){
 if(!allowed()||!entry||!Number.isFinite(x)||!Number.isFinite(y))return false;
 stop();
 const {mod,options,duration=mod.meta.duration}=entry;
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
const noteGroups = {save:"discovery", focus:"focus", taskDone:"reward", note:"calm", tomorrow:"travel"};
function playCatalog(detail, group, fallback) {
 const ticket = ++request;
 if (!allowed()) return;
 const choices = Object.hasOwn(catalog,group) ? catalog[group] : null;
 const index = rotation.get(group) ?? 0;
 const id = detail.id || choices?.[index % choices.length];
 if (!id) return;
 if (choices) rotation.set(group,index+1);
 Promise.resolve().then(()=>loadEffect(id)).then(mod=>{
  if (ticket === request) play({...detail,kind:id},{mod,options:{},duration:Math.min(mod.meta.duration,1.15)});
 }).catch(()=>{
  if (ticket === request && fallback) play(detail);
 });
}
document.addEventListener("max-pixelfx-play",event=>{
 const detail=event.detail;
 if (!detail || !allowed()) return;
 const group=Object.hasOwn(noteGroups,detail.kind)?noteGroups[detail.kind]:null;
 if (group && detail.rotate) {
  playCatalog(detail,group,true);event.preventDefault();return;
 }
 ++request;
 try{if(play(detail))event.preventDefault();}catch{stop();}
});
document.addEventListener("max-pixelfx-catalog",event=>{
 if(!event.detail || !allowed())return;
 playCatalog(event.detail,event.detail.group,false);
 event.preventDefault();
});
function cancel(){++request;stop();}
document.addEventListener("max-pixelfx-stop",cancel);
document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel();});
window.addEventListener("pagehide",cancel);
motion.addEventListener?.("change",()=>{if(motion.matches)cancel();});

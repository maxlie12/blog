"use client";
import { useEffect,useRef,useState } from "react";
import { getCharacterSkill,routeSkill } from "@/lib/characterSkills";
import { FX_THEME,isFxKind,type FxKind } from "@/lib/learningFx";

function getKind(el:HTMLElement):FxKind{
 const explicit=el.dataset.fx;
 if(isFxKind(explicit))return explicit;
 if(el.matches("input[type=radio],input[type=checkbox],[role=radio]"))return "choice";
 if(el.closest(".ll-player"))return "listen";
 const link=el.getAttribute("href")??"";
 if(link.startsWith("/learning/explore"))return "book";
 if(link.startsWith("/learning/speaking"))return "speak";
 if(link.startsWith("/learning/listening"))return "listen";
 return "tap";
}
export function PixelLearningFx({pathname}:{pathname:string}){
 const priorPath=useRef(pathname);
 const host=useRef<HTMLDivElement>(null);
 const [enabled,setEnabled]=useState(true);
 useEffect(()=>{const timer=window.setTimeout(()=>{try{setEnabled(localStorage.getItem("pixel-high-fx")!=="off");}catch{}},0);return()=>window.clearTimeout(timer);},[]);
 useEffect(()=>{
  const layer=host.current;if(!layer)return;
  const root=layer.closest<HTMLElement>(".learning-arcade");if(!root)return;
  let last=0;
  const pending=new Set<number>();
  const clean=()=>{for(const id of pending)window.clearTimeout(id);pending.clear();layer.replaceChildren();};
  const burst=(kind:FxKind,anchor:HTMLElement|null,x?:number,y?:number,travel=false)=>{
   if(!enabled||root.getAttribute("data-motion")==="off"||window.matchMedia("(prefers-reduced-motion: reduce)").matches||document.hidden)return;
   if(!anchor?.isConnected)anchor=null;
   const now=performance.now();if(now-last<120)return;last=now;
   if(kind==="tap"||kind==="choice"){if(anchor&&typeof anchor.animate==="function")anchor.animate([{filter:"brightness(1)"},{filter:"brightness(1.08)"},{filter:"brightness(1)"}],{duration:160});return;}
   const rect=anchor?.getBoundingClientRect();
   const cx=x??(rect?rect.left+rect.width/2:innerWidth/2),cy=y??(rect?rect.top+rect.height/2:innerHeight/2);
   const theme=FX_THEME[kind];
   const skill=getCharacterSkill(root.dataset.role,kind,travel);
   const calm=kind==="listen"||kind==="speak"||kind==="retry";
   const group=document.createElement("div");group.className="pixel-fx-burst";group.dataset.kind=kind;group.dataset.skill=skill.shape;group.dataset.travel=String(travel);group.style.left=Math.max(12,Math.min(innerWidth-12,cx))+"px";group.style.top=Math.max(12,Math.min(innerHeight-12,cy))+"px";group.style.setProperty("--fx-color",calm?theme.color:skill.color);group.style.setProperty("--fx-accent",calm?theme.accent:skill.accent);
   const ring=document.createElement("i");ring.className="pixel-fx-ring";group.append(ring);
   const count=Math.min(window.matchMedia("(max-width:600px)").matches?4:6,theme.count);
   for(let i=0;i<count;i++){const dot=document.createElement("i");dot.className="pixel-fx-dot";const angle=i*Math.PI*2/count;const radius=12+(i%3)*8;dot.style.setProperty("--dx",Math.round(Math.cos(angle)*radius)+"px");dot.style.setProperty("--dy",Math.round(Math.sin(angle)*radius)+"px");dot.style.animationDelay=(i%3)*18+"ms";group.append(dot);}
   if(!travel&&(kind==="complete"||kind==="success"||kind==="retry")){const badge=document.createElement("span");badge.className="pixel-fx-label";badge.textContent=(calm?theme.symbol:skill.symbol)+" "+theme.label;group.append(badge);}
   while(layer.childElementCount>=2)layer.firstElementChild?.remove();layer.append(group);
   if(anchor&&typeof anchor.animate==="function")anchor.animate([{filter:"brightness(1)"},{filter:"brightness(1.18)"},{filter:"brightness(1)"}],{duration:260});
   const timer=window.setTimeout(()=>{group.remove();pending.delete(timer);},650);pending.add(timer);
  };
  const activate=(e:MouseEvent)=>{
   if(!e.isTrusted||!(e.target instanceof Element))return;
   const target=e.target.closest<HTMLElement>("button,a,summary,[role=button],input[type=radio],input[type=checkbox]");
   if(!target||!root.contains(target)||target.closest(".cozy-appearance,.cozy-settings-link,.study-mode-picker")||target.matches(":disabled,[aria-disabled=true]")||target.dataset.fx==="result")return;
   const kind=getKind(target);burst(kind,target,e.detail?e.clientX:undefined,e.detail?e.clientY:undefined);
   document.dispatchEvent(new CustomEvent("pixel-fx-sound",{detail:kind}));
  };
  const travel=(e:Event)=>{const path=(e as CustomEvent<string>).detail;if(typeof path!=="string")return;const kind=routeSkill(path);const link=root.querySelector<HTMLElement>('.retro-nav [aria-current="page"]');if(link&&kind!=="tap")burst(kind,link,undefined,undefined,true);};
  document.addEventListener("pixel-route-skill",travel);
  const result=(e:Event)=>{const detail=(e as CustomEvent<{kind:unknown;anchor?:HTMLElement}>).detail;if(!isFxKind(detail?.kind))return;burst(detail.kind,detail.anchor??(document.activeElement instanceof HTMLElement?document.activeElement:null));document.dispatchEvent(new CustomEvent("pixel-fx-sound",{detail:detail.kind}));};
  root.addEventListener("click",activate,true);document.addEventListener("pixel-learning-fx",result);
  return()=>{root.removeEventListener("click",activate,true);document.removeEventListener("pixel-learning-fx",result);document.removeEventListener("pixel-route-skill",travel);clean();};
 },[enabled]);
 useEffect(()=>{if(priorPath.current===pathname)return;priorPath.current=pathname;const timer=window.setTimeout(()=>document.dispatchEvent(new CustomEvent("pixel-route-skill",{detail:pathname})),100);return()=>window.clearTimeout(timer);},[pathname]);
 return <><label className="pixel-fx-settings"><input type="checkbox" checked={enabled} onChange={e=>{const next=e.target.checked;setEnabled(next);try{localStorage.setItem("pixel-high-fx",next?"on":"off");}catch{}}}/> Hiệu ứng tương tác nhẹ</label><div ref={host} className="pixel-fx-layer" aria-hidden="true"/></>;
}

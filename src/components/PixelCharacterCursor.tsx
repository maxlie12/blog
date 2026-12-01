"use client";
import {useEffect,useRef,useState} from "react";
import {PixelActor,type PixelRole} from "./PixelActors";
export function PixelCharacterCursor({role}:{role:PixelRole}){
 const sprite=useRef<HTMLDivElement>(null);
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{const timer=window.setTimeout(()=>{try{setEnabled(localStorage.getItem("pixel-character-cursor")==="on");}catch{}},0);return()=>window.clearTimeout(timer);},[]);
 useEffect(()=>{
  const node=sprite.current;if(!node||!enabled)return;
  const root=node.closest<HTMLElement>(".learning-arcade");if(!root)return;
  const fine=window.matchMedia("(hover:hover) and (pointer:fine)");
  const reduced=window.matchMedia("(prefers-reduced-motion:reduce)");
  let frame=0,x=0,y=0,pressed=0;
  function hide(){node!.dataset.visible="false";if(frame){cancelAnimationFrame(frame);frame=0;}}
  function move(e:PointerEvent){
   if(e.pointerType!=="mouse"||!fine.matches||reduced.matches||root!.dataset.motion==="off"||!(e.target instanceof Element)||e.target.closest("input,textarea,select,[contenteditable=true],.pixel-cursor-settings")){hide();return;}
   const selection=window.getSelection();if(selection&&!selection.isCollapsed){hide();return;}
   x=e.clientX;y=e.clientY;
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;node!.style.transform="translate3d("+Math.round(x+12)+"px,"+Math.round(y+10)+"px,0)";node!.dataset.visible="true";});
  }
  function down(e:PointerEvent){if(e.pointerType!=="mouse"||node!.dataset.visible!=="true")return;node!.dataset.cast="true";window.clearTimeout(pressed);pressed=window.setTimeout(()=>{node!.dataset.cast="false";},320);}
  root.addEventListener("pointermove",move);root.addEventListener("pointerleave",hide);root.addEventListener("pointerdown",down);window.addEventListener("blur",hide);fine.addEventListener("change",hide);reduced.addEventListener("change",hide);
  return()=>{hide();window.clearTimeout(pressed);root.removeEventListener("pointermove",move);root.removeEventListener("pointerleave",hide);root.removeEventListener("pointerdown",down);window.removeEventListener("blur",hide);fine.removeEventListener("change",hide);reduced.removeEventListener("change",hide);};
 },[enabled]);
 return <><label className="pixel-cursor-settings"><input type="checkbox" checked={enabled} onChange={e=>{const next=e.target.checked;setEnabled(next);try{localStorage.setItem("pixel-character-cursor",next?"on":"off");}catch{}}}/> Con trỏ nhân vật (tùy chọn trên máy tính)</label><div className="pixel-character-cursor" ref={sprite} data-visible="false" aria-hidden="true"><PixelActor role={role}/></div></>;
}

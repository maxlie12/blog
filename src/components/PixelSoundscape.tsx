"use client";
import {useEffect,useRef,useState} from "react";
import {createPixelAudio,parsePixelAudio,PIXEL_TRACKS,type PixelAudio,type PixelTrackId} from "@/lib/pixelAudio";

export function PixelSoundscape(){
 const [prefs,setPrefs]=useState(()=>parsePixelAudio(null));
 const [playing,setPlaying]=useState(false);
 const [message,setMessage]=useState("");
 const [enabledFx,setEnabledFx]=useState(false);
 const engine=useRef<PixelAudio|null>(null);
 const blocked=useRef(false);
 const generation=useRef(0);
 const ready=useRef(false);
 useEffect(()=>{
  const timer=window.setTimeout(()=>{try{setPrefs(parsePixelAudio(localStorage.getItem("pixel-audio-v1")));}catch{}ready.current=true;},0);
  return ()=>window.clearTimeout(timer);
 },[]);
 useEffect(()=>{
  if(ready.current)try{localStorage.setItem("pixel-audio-v1",JSON.stringify(prefs));}catch{}
 },[prefs]);
 useEffect(()=>{
  function pause(){generation.current++;blocked.current=true;engine.current?.silence();setPlaying(false);setEnabledFx(false);}
  function hidden(){if(document.hidden)pause();}
  function click(e:MouseEvent){if(blocked.current||!enabledFx||!e.isTrusted||!(e.target instanceof Element))return;const control=e.target.closest("button,a,summary,[role=button],input[type=checkbox],input[type=radio],select");if(control&&control.closest(".learning-arcade")&&!control.closest(".pixel-soundscape")&&!control.matches(":disabled,[aria-disabled=true]"))engine.current?.click();}
  document.addEventListener("play",pause,true);
  document.addEventListener("study-voice-start",pause);
  document.addEventListener("visibilitychange",hidden);
  document.addEventListener("click",click);
  return ()=>{document.removeEventListener("play",pause,true);document.removeEventListener("study-voice-start",pause);document.removeEventListener("visibilitychange",hidden);document.removeEventListener("click",click);};
 },[enabledFx]);
 useEffect(()=>()=>{generation.current++;engine.current?.dispose();engine.current=null;},[]);
 async function unlock(){
  const request=++generation.current;
  try{engine.current??=createPixelAudio();const audio=engine.current;if(!audio||!await audio.unlock()){setMessage("Thiết bị chưa cho phát âm thanh.");return null;}if(request!==generation.current||document.hidden)return null;blocked.current=false;setMessage("");return audio;}
  catch{setMessage("Không bật được âm thanh; vẫn có thể học.");return null;}
 }
 async function toggle(){if(playing){generation.current++;engine.current?.stop();setPlaying(false);return;}const audio=await unlock();if(!audio)return;audio.volume(prefs.volume);audio.start(prefs.track);setPlaying(true);if(prefs.fx)setEnabledFx(true);}
 async function toggleFx(){if(enabledFx){setEnabledFx(false);setPrefs(p=>({...p,fx:false}));return;}const audio=await unlock();if(!audio)return;setEnabledFx(true);setPrefs(p=>({...p,fx:true}));audio.click();}
 function select(id:PixelTrackId){generation.current++;engine.current?.stop();setPlaying(false);setPrefs(p=>({...p,track:id}));}
 return <aside className="pixel-soundscape" data-playing={playing} aria-label="Pixel radio">
 <div className="pixel-radio-top"><div className="pixel-radio-art" aria-hidden="true"><i/><i/><i/><i/><i/></div><div><small>MAX FM · ORIGINAL GAME LOOPS</small><strong>{PIXEL_TRACKS.find(t=>t.id===prefs.track)?.name}</strong></div><button type="button" aria-pressed={playing} onClick={toggle}>{playing?"Ⅱ Dừng":"▶ Phát"}</button></div>
 <details><summary>Playlist · âm lượng · hiệu ứng</summary><div className="pixel-radio-controls"><label>Giai điệu<select value={prefs.track} onChange={e=>select(e.target.value as PixelTrackId)}>{PIXEL_TRACKS.map(t=><option key={t.id} value={t.id}>{t.name} — {t.style}</option>)}</select></label><label>Âm lượng nhạc · {Math.round(prefs.volume*100)}%<input type="range" min="0" max="100" value={Math.round(prefs.volume*100)} onChange={e=>{const volume=Number(e.target.value)/100;setPrefs(p=>({...p,volume}));engine.current?.volume(volume);}}/></label><button type="button" aria-pressed={enabledFx} onClick={toggleFx}>{enabledFx?"SFX: bật":"SFX: tắt"}</button><p>Nhạc và tiếng chạm tự tổng hợp, không dùng nhạc game có bản quyền. Tự dừng khi nghe bài, ghi âm hoặc rời ứng dụng. Bấm phát lại nếu muốn.</p><p role="status">{message}</p></div></details></aside>;
}

import { FX_THEME,type FxKind } from "./learningFx.ts";
/** Original, locally synthesized loops; no commercial game soundtrack or audio downloads. */
export const PIXEL_TRACKS = [
 {id:"rain",name:"Rainy Library",style:"16-bit · 66 BPM",bpm:66,wave:"triangle",chords:[[48,52,55,59],[45,48,52,55],[41,45,48,52],[43,47,50,53]],melody:[72,76,79,76,74,72,69,67]},
 {id:"village",name:"Morning Village",style:"8-bit · 84 BPM",bpm:84,wave:"square",chords:[[55,59,62],[52,55,59],[48,52,55],[50,54,57]],melody:[74,71,74,79,76,74,71,69]},
 {id:"mountain",name:"Cloud Mountain",style:"16-bit · 72 BPM",bpm:72,wave:"sine",chords:[[50,53,57,60],[46,50,53,57],[48,52,55,60],[45,48,52,55]],melody:[69,72,74,77,76,72,69,67]},
 {id:"moon",name:"Moonlit Study",style:"8-bit · 60 BPM",bpm:60,wave:"triangle",chords:[[45,48,52,55],[41,45,48,52],[48,52,55,59],[43,47,50,53]],melody:[72,69,67,64,65,69,67,64]}
] as const;
export type PixelTrackId=typeof PIXEL_TRACKS[number]["id"];
export function parsePixelAudio(raw:string|null){
 try{const p=JSON.parse(raw??"null");return {track:PIXEL_TRACKS.some(t=>t.id===p?.track)?p.track as PixelTrackId:"rain" as PixelTrackId,volume:typeof p?.volume==="number"&&Number.isFinite(p.volume)?Math.max(0,Math.min(1,p.volume)):.25,fx:p?.fx===true};}
 catch{return {track:"rain" as PixelTrackId,volume:.25,fx:false};}
}
const freq=(m:number)=>440*2**((m-69)/12);
export function createPixelAudio(){
 const Context=window.AudioContext??(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
 if(!Context)return null;
 const ctx=new Context();
 const music=ctx.createGain(),fx=ctx.createGain(),filter=ctx.createBiquadFilter();
 filter.type="lowpass";filter.frequency.value=1800;music.connect(filter).connect(ctx.destination);fx.connect(ctx.destination);music.gain.value=0;fx.gain.value=.12;
 let timer:number|undefined,step=0,next=0,volume=.25,playing=false,lastClick=-1;
 const voices=new Set<OscillatorNode>();
 function note(m:number,at:number,len:number,amp:number,wave:OscillatorType,target:AudioNode){
  const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=wave;osc.frequency.value=freq(m);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(amp,at+.018);gain.gain.exponentialRampToValueAtTime(.0001,at+len);osc.connect(gain).connect(target);voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();gain.disconnect();};osc.start(at);osc.stop(at+len+.02);
 }
 function stop(){
  playing=false;if(timer!==undefined){window.clearInterval(timer);timer=undefined;}
  music.gain.setTargetAtTime(0,ctx.currentTime,.025);
 }
 function start(id:PixelTrackId){
  stop();for(const voice of voices){try{voice.stop();}catch{/* ended */}}const t=PIXEL_TRACKS.find(t=>t.id===id)??PIXEL_TRACKS[0];playing=true;step=0;next=ctx.currentTime+.05;music.gain.setTargetAtTime(volume*volume,ctx.currentTime,.04);
  const tick=()=>{if(!playing||ctx.state!=="running")return;if(next<ctx.currentTime)next=ctx.currentTime+.04;const beat=60/t.bpm;while(next<ctx.currentTime+.12){const bar=Math.floor(step/8)%t.chords.length,pos=step%8,ch=t.chords[bar];if(pos===0){ch.forEach((m,i)=>note(m,next+i*.045,beat*3.6,.11,"triangle",music));note(ch[0]-12,next,beat*1.8,.16,"sine",music);}if(pos%2===0)note(t.melody[(Math.floor(step/2))%t.melody.length],next,beat*.68,t.wave==="square"?.045:.09,t.wave,music);if(pos===4)note(ch[0],next,beat*1.4,.09,"triangle",music);step++;next+=beat/2;}};
  tick();timer=window.setInterval(tick,40);
 }
 return {async unlock(){await ctx.resume();return ctx.state==="running";},start,stop,volume(v:number){volume=Math.max(0,Math.min(1,v));if(playing)music.gain.setTargetAtTime(volume*volume,ctx.currentTime,.04);},click(kind:FxKind="tap",shift=0){if(ctx.state!=="running"||ctx.currentTime-lastClick<.09)return;lastClick=ctx.currentTime;FX_THEME[kind].notes.forEach((m,i)=>note(m+shift,ctx.currentTime+i*.07,.12,.16,"triangle",fx));},silence(){stop();for(const voice of voices){try{voice.stop();}catch{/* ended */}}},dispose(){stop();void ctx.close().catch(()=>{});}};
}
export type PixelAudio=NonNullable<ReturnType<typeof createPixelAudio>>;

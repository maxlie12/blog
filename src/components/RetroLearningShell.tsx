"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LearningInstall } from "./LearningInstall";
import { StudyModeTrial } from "./StudyModeTrial";
import type { StudyMode } from "@/lib/studyModeTrial";
import { PixelCharacterCursor } from "./PixelCharacterCursor";
import { PixelLearningFx } from "./PixelLearningFx";
import { PixelSoundscape } from "./PixelSoundscape";
import { PixelActor, PixelWeather, PIXEL_ROLES, ROLE_NAMES, type PixelRole } from "./PixelActors";
import { useEffect, useState, type ReactNode } from "react";

const PIXELS = {"home":["00011000","00122100","01222210","12222221","01111110","01233210","01233210","01111110"],"listen":["00111100","01122110","11000011","11000011","13000031","13000031","13000031","01000010"],"book":["00011000","11111111","12211221","12211221","12211221","12211221","11111111","00011000"],"speak":["00011000","00122100","00122100","10122101","10111101","01111110","00011000","00111100"],"review":["00111100","01122210","11122221","12223221","12232221","12322221","01222210","00111100"]} as const;
type Glyph = keyof typeof PIXELS;
// Pixelarticons by Gerrit Halfmann (MIT); license in public/licenses/pixelarticons.txt.
const OPEN_ICONS: Partial<Record<Glyph,string[]>> = {"home":["M4 20h16v2H4zm16-10h2v10h-2zM2 10h2v10H2zm2-2h2v2H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h4v2h-4zm4 2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM8 14h2v6H8zm2-2h4v2h-4zm4 2h2v6h-2z"],"listen":["M14 13h7v2h-7zm2 6h3v2h-3z","M14 13h2v8h-2zm5-6h2v12h-2zM3 13h7v2H3zm2 6h3v2H5z","M3 7h2v12H3zm5 6h2v8H8zM7 3h10v2H7zM5 5h2v2H5zm12 0h2v2h-2z"],"book":["M2 3h9v2H2zM0 19h11v2H0zM13 3h9v2h-9zm0 16h11v2H13zM11 5h2v18h-2zM0 5h2v14H0zm22 0h2v14h-2zm-7 2h5v2h-5zm0 4h5v2h-5zm0 4h2v2h-2z"],"speak":["M10 2h4v2h-4zM8 4h2v10H8zm2 10h4v2h-4zm4-10h2v10h-2zM4 10h2v6H4zm2 6h2v2H6zm2 2h8v2H8zm8-2h2v2h-2zm2-6h2v6h-2zm-7 10h2v2h-2z"],"review":["M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zM7 11h2v6H7zm4-4h2v10h-2zm4 6h2v4h-2z"]};
export function RetroIcon({name}: {name:Glyph}) {
  const paths = OPEN_ICONS[name];
  if(paths) return <svg className="retro-icon" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">{paths.map(d=><path key={d} d={d}/>)}</svg>;
  const colors = ["transparent","#392b45","#eeb964","#fff2d8"];
  return <svg className="retro-icon" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">{PIXELS[name].flatMap((row,y)=>Array.from(row,(cell,x)=>cell==="0"?null:<rect key={x+":"+y} x={x} y={y} width="1" height="1" fill={colors[Number(cell)]}/>))}</svg>;
}
const NAV: {href:string;label:string;glyph:Glyph}[] = [
 {href:"/learning",label:"Trang chủ",glyph:"home"},
 {href:"/learning/listening",label:"Phòng nghe",glyph:"listen"},
 {href:"/learning/explore",label:"Thư viện",glyph:"book"},
 {href:"/learning/speaking",label:"Phòng nói",glyph:"speak"},
 {href:"/learning#learning-progress",label:"Tiến độ",glyph:"review"},
];
export function RetroLearningShell({children}:{children:ReactNode}) {
 const pathname=usePathname();
 const [mode,setMode]=useState<"8"|"16">("16");
 const [role,setRole]=useState<PixelRole>("knight");
 const [motion,setMotion]=useState(true);
 const [studyMode,setStudyMode]=useState<StudyMode>("immersive");
 useEffect(()=>{const timer=window.setTimeout(()=>{try{const saved=localStorage.getItem("max-learning-retro");if(saved==="8"||saved==="16")setMode(saved);const character=localStorage.getItem("max-learning-role") as PixelRole;if(PIXEL_ROLES.includes(character))setRole(character);setMotion(localStorage.getItem("max-learning-motion")!=="off");setStudyMode(localStorage.getItem("max-learning-study-mode")==="focus"?"focus":"immersive");}catch{}},0);return()=>window.clearTimeout(timer);},[]);
 function chooseStudyMode(next:StudyMode){setStudyMode(next);try{localStorage.setItem("max-learning-study-mode",next);}catch{}}
 function choose(next:"8"|"16"){setMode(next);try{localStorage.setItem("max-learning-retro",next);}catch{}}
 if(pathname?.startsWith("/learning/world")||pathname?.startsWith("/learning/village"))return <>{children}</>;
 const home=pathname==="/learning";
 return <div className="learning-arcade" data-role={role} data-retro={mode} data-study-mode={studyMode} data-motion={motion&&studyMode==="immersive"?"on":"off"}>
  <header className="retro-top"><Link href="/learning" className="retro-brand"><RetroIcon name="book"/> MAX LEARNING</Link>
    <a className="cozy-settings-link" href="#learning-appearance" data-fx="tap">Tùy chỉnh</a>
  </header>
  <div className="study-mode-picker" role="group" aria-label="Chế độ học"><button type="button" aria-pressed={studyMode==="immersive"} onClick={()=>chooseStudyMode("immersive")}>Cozy Pixel · thư giãn</button><button type="button" aria-pressed={studyMode==="focus"} onClick={()=>chooseStudyMode("focus")}>Focus · tập trung</button></div>
  <nav className="retro-nav" aria-label="Điều hướng Max Learning">{NAV.map(item=><Link key={item.href} href={item.href} aria-current={item.href==="/learning"?home?"page":undefined:!item.href.includes("#")&&pathname?.startsWith(item.href)?"page":undefined}><RetroIcon name={item.glyph}/>{item.label}</Link>)}</nav>
  {children}
  <section id="learning-appearance" className="cozy-appearance" aria-label="Tùy chỉnh trải nghiệm học">
   <h2>Tùy chỉnh trải nghiệm</h2>
   {studyMode==="immersive"&&<>
    <details className="cozy-pixel-options"><summary>Phong cách 8-bit / 16-bit</summary><div className="retro-mode" role="group" aria-label="Phong cách pixel"><button type="button" aria-pressed={mode==="8"} onClick={()=>choose("8")}>8-BIT</button><button type="button" aria-pressed={mode==="16"} onClick={()=>choose("16")}>16-BIT</button></div></details>
    <details className="pixel-character-menu"><summary>Nhân vật đồng hành · {ROLE_NAMES[role]}</summary><div className="pixel-character-grid">{PIXEL_ROLES.map(id=><button key={id} type="button" aria-pressed={role===id} onClick={()=>{setRole(id);try{localStorage.setItem("max-learning-role",id);}catch{}}}><PixelActor role={id}/>{ROLE_NAMES[id]}</button>)}</div><label className="pixel-motion-toggle"><input type="checkbox" checked={motion} onChange={e=>{const next=e.target.checked;setMotion(next);try{localStorage.setItem("max-learning-motion",next?"on":"off");}catch{}}}/> Hiệu ứng chuyển động</label></details>
    <PixelSoundscape/>
    <PixelLearningFx pathname={pathname??"/learning"}/>
    <PixelCharacterCursor role={role}/>
   </>}
   {home&&<><details className="study-strategies"><summary>Phương pháp học · chọn theo mục tiêu</summary><p>Chọn cách học phù hợp với mục tiêu hôm nay.</p><div className="study-strategy-grid"><button type="button" className="button button--ghost" onClick={()=>chooseStudyMode("focus")}><strong>Tập trung đọc</strong><span>Tắt nhiễu, đọc một đoạn không tra nghĩa.</span></button><Link className="button button--ghost" href="/learning/listening"><strong>Chủ động nhớ lại</strong><span>Nghe, tự trả lời rồi kiểm tra đáp án.</span></Link><Link className="button button--ghost" href="/learning/explore"><strong>Học theo ngữ cảnh</strong><span>Tra từ trong truyện, dùng lại khi viết.</span></Link><Link className="button button--ghost" href="/learning#learning-progress"><strong>Xem tiến độ</strong><span>Xem tiến độ và chọn việc tiếp theo.</span></Link><Link className="button button--ghost" href="/learning/explore"><strong>Ôn từ dài hạn</strong><span>Mở truyện, đến phần ôn từ trong xưởng viết.</span></Link></div></details><StudyModeTrial mode={studyMode} onMode={chooseStudyMode}/><LearningInstall/></>}
   {home&&studyMode==="immersive"&&<section className="retro-hero"><div className="retro-hero-copy"><span className="retro-kicker">COZY PIXEL · ENGLISH + 中文</span><h2>Một góc học bình yên.</h2><p>English · 中文 — nghe, đọc, nói, viết và khám phá thế giới qua câu chuyện.</p><span className="retro-kicker">HỌC THEO NHỊP CỦA BẠN</span></div>
  <div className="pixel-hero-scene"><svg className="retro-hero-art" viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
    <rect width="160" height="96" fill="#654a77"/><path fill="#94709b" d="M0 12h160v15H0z"/><path fill="#d38ba5" d="M0 27h160v16H0z"/><path fill="#f5b490" d="M0 43h160v15H0z"/>
    <path fill="#ffdf9a" d="M109 13h20v4h6v6h4v18h-4v6h-6v4h-20v-4h-6v-6h-4V23h4v-6h6z"/>
    <path fill="#826289" d="M0 60h12V48h12V37h9V27h12v12h12v10h9v12h16V49h12V39h10v-8h10v12h12v9h10v11h24v33H0z"/>
    <path fill="#4d536b" d="M0 67h22V53h10v-7h9v12h13v9h19V56h12V48h9v8h12v12h13V52h12v-9h10v10h10v12h9v31H0z"/>
    <path fill="#426452" d="M0 75h15v-8h25v8h25v-7h24v7h22v-7h29v7h20v21H0z"/>
    <path fill="#74936d" d="M0 79h160v5H0z"/><path fill="#af785d" d="M0 84h160v12H0z"/><path fill="#d49a72" d="M0 84h160v3H0z"/>
    <g className="pixel-drift" fill="#ffe7cf" opacity=".65"><path d="M12 20h18v3H12zm8-3h7v3h-7zM96 34h19v3H96zm7-3h7v3h-7z"/></g>
    <g fill="#392b45"><path d="M0 0h160v4H0zM0 0h5v96H0zM155 0h5v96h-5zM77 0h5v84h-5zM0 40h160v4H0z"/></g>
    <path fill="#382b45" d="M18 60h26v4h5v20H13V64h5z"/><path fill="#c78b65" d="M19 64h8v16h-8z"/><path fill="#ecd99e" d="M28 66h7v14h-7z"/><path fill="#819b77" d="M36 62h7v18h-7z"/>
    <path fill="#392b45" d="M62 33h20v4h7v7h4v22h-5v6H56v-6h-4V44h4v-7h6z"/><path fill="#9a593f" d="M62 37h20v4h7v17h-5V48H66v12H56V44h6z"/><path fill="#f4c49c" d="M64 48h20v16H64z"/><path fill="#392b45" d="M68 53h3v5h-3zM79 53h3v5h-3z"/><path fill="#df8a76" d="M73 61h5v2h-5z"/>
    <path fill="#e5d6c9" d="M57 45h4v18h-4zM88 45h4v18h-4zM61 36h27v4H61z"/><path fill="#bc785e" d="M55 66h38v18H55z"/>
    <path fill="#392b45" d="M48 70h22v3h11v-3h22v17H48z"/><path fill="#fff0c9" d="M50 72h20v3h5v10H50zM79 75h4v-3h18v13H79z"/><path fill="#bb9271" d="M54 77h13v1H54zM84 77h13v1H84zM54 81h13v1H54zM84 81h13v1H84z"/>
    <path fill="#392b45" d="M119 70h5v5h9v-5h5v7h4v7h-27v-7h4z"/><path fill="#fff1d4" d="M121 73h3v5h9v-5h3v6h4v5h-23v-5h4z"/><path fill="#b67c54" d="M122 76h3v3h-3zM133 76h3v3h-3z"/><path fill="#392b45" d="M123 80h2v2h-2zM134 80h2v2h-2z"/>
    <g className="pixel-sparkles" fill="#fff0c9"><path d="M8 11h4v4H8zM50 9h3v3h-3zM143 18h3v3h-3zM12 32h2v2h-2z"/></g>
  </svg><PixelWeather/><div className="pixel-hero-companion"><PixelActor role={role}/></div></div></section>}
  </section>

 </div>;
}

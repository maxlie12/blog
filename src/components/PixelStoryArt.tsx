import type { ExploreTopic } from "@/lib/exploreLibrary";
import { PixelSceneCompanion } from "./PixelActors";

/** Original pixel landscapes. Fixed palette, no network images or emoji rendering. */
type Scene = "tea"|"mountain"|"letter"|"library"|"workshop"|"civic"|"reflection";
const scenes: Record<ExploreTopic,Scene> = {"Đời sống":"tea","Du lịch":"mountain","Văn học":"library","Công nghệ":"workshop","Pháp lý & xã hội":"civic","Triết học":"reflection"};
export function PixelStoryArt({topic,id}:{topic:ExploreTopic;id:string}) {
 const scene:Scene=id==="mountain-letter-v1"?"letter":scenes[topic];
 const outdoors=scene==="mountain"||scene==="letter"||scene==="reflection";
 return <div className="pixel-story-frame"><svg className="pixel-story-art" viewBox="0 0 128 72" shapeRendering="crispEdges" aria-hidden="true">
 <rect width="128" height="72" fill={outdoors?"#796eae":"#55405e"}/>
 {outdoors?<g>
 <path fill="#c88da6" d="M0 14h128v17H0z"/><path fill="#ffc6a1" d="M0 31h128v15H0z"/>
 <path fill="#ffe5ac" d="M89 8h16v4h4v16h-4v4H89v-4h-4V12h4z"/>
 <path fill="#a19abd" d="M0 44h9v-7h9v-8h8V18h9v7h9v10h11v9h15V31h11v-9h9v8h9v9h11v5h18v28H0z"/>
 <path fill="#f5e9d9" d="M26 18h9v7h9v6h-9v-4h-7v4H18v-2h8zM81 22h9v8h9v4H81z"/>
 <path fill="#526f71" d="M0 51h16v-8h17v6h17v-8h20v8h14v-6h21v8h23v21H0z"/><path fill="#416356" d="M0 58h128v14H0z"/>
 <path fill="#8faa80" d="M0 59h25v3H0zM98 61h30v3H98z"/><path fill="#d6ae8b" d="M65 52h8v5h-4v6h11v9H50v-6h10v-7h5z"/>
 {scene==="letter"&&<g><path fill="#493647" d="M12 48h34v4H12zm4 4h4v13h-4zm22 0h4v13h-4z"/><path fill="#ffe4b3" d="M20 41h19v10H20z"/><path fill="#b68b72" d="M20 41h3v2h3v2h4v-2h3v-2h6v2h-4v3H24v-3h-4z"/><path fill="#ba5d60" d="M28 45h4v4h-4z"/></g>}
 {scene==="reflection"&&<g><path fill="#a8b9a1" d="M20 52h12v3H20zM24 55h5v11h-5z"/><path fill="#3c554b" d="M19 50h16v3H19z"/><path fill="#ead6a3" d="M51 59h9v4h-9z"/></g>}
 </g>:<g>
 <rect x="7" y="6" width="43" height="42" fill="#cda079"/><rect x="10" y="9" width="37" height="36" fill="#a18cb8"/>
 <path fill="#ffc6a1" d="M10 27h37v18H10z"/><path fill="#617e71" d="M10 36h8v-7h10v7h19v9H10z"/><path fill="#6a4655" d="M27 9h3v36h-3zM10 25h37v3H10z"/>
 <rect x="58" y="5" width="62" height="43" fill="#885d55"/><rect x="62" y="9" width="54" height="34" fill="#3d324b"/>
 {[0,1,2,3,4,5,6,7].map((i)=><rect key={i} x={64+i*6} y={i%2?13:16} width="5" height={i%2?16:13} fill={["#d8b477","#9da97c","#c17d77","#a99ac8"][i%4]}/>)}
 <path fill="#c68c69" d="M58 29h62v4H58zM0 48h128v24H0z"/><path fill="#a66e59" d="M0 54h128v3H0zM0 67h128v3H0z"/>
 {scene==="tea"?<g><path fill="#6a4a50" d="M30 44h61v5H30zM34 49h5v18h-5zM83 49h5v18h-5z"/><path fill="#537e67" d="M49 27h20v4h5v13H45V31h4zM74 32h9v4h-9zM42 30h5v8h-5z"/><path fill="#e7d9b8" d="M52 24h14v4H52zM81 38h9v7h-9z"/><path fill="#f9edca" d="M83 25h2v5h-2zM86 20h2v5h-2z"/></g>:scene==="workshop"?<g><path fill="#49374c" d="M23 37h83v7H23zM28 44h6v24h-6zM96 44h6v24h-6z"/><path fill="#33283f" d="M40 12h46v27H40z"/><rect x="44" y="16" width="38" height="18" fill="#6e9d9b"/><path fill="#f5d58a" d="M47 28h5v-7h5v4h6v-8h4v12h5v-7h6v9H47z"/><path fill="#c8c0b8" d="M62 39h4v4h-4zM49 43h30v3H49z"/><path fill="#dcba77" d="M88 30h14v8H88z"/><rect x="91" y="32" width="3" height="3" fill="#af5d5c"/></g>:scene==="civic"?<g><path fill="#e5cbaa" d="M30 43h68v5H30zM39 24h8v19h-8zM58 24h8v19h-8zM78 24h8v19h-8zM27 19h74v5H27zM42 12h44v7H42z"/><path fill="#a48774" d="M23 48h82v4H23zM33 52h62v4H33z"/></g>:<g><path fill="#584257" d="M22 42h84v5H22zM29 47h6v20h-6zM94 47h6v20h-6z"/><path fill="#443247" d="M40 28h22v4h6v-4h22v19H40z"/><path fill="#fff0c9" d="M42 30h20v4h4v11H42zM70 34h2v-4h16v15H70z"/><path fill="#bb9271" d="M46 36h14v1H46zM74 36h10v1H74zM46 40h14v1H46zM74 40h10v1H74z"/><path fill="#edc677" d="M16 24h11v4H16zM19 28h5v14h-5z"/></g>}
 </g>}
 </svg><PixelSceneCompanion topic={topic}/></div>;
}

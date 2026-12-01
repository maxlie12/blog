import type { ExploreTopic } from "@/lib/exploreLibrary";
export const PIXEL_ROLES=["knight","samurai","witch","king","farmer"] as const;
export type PixelRole=typeof PIXEL_ROLES[number];
export const ROLE_NAMES:Record<PixelRole,string>={knight:"Hiệp sĩ",samurai:"Samurai",witch:"Phù thủy",king:"Nhà vua",farmer:"Nông dân"};
const COLORS:Record<PixelRole,[string,string,string]>={knight:["#a9bfd0","#6c7b9b","#d4e6e9"],samurai:["#bc645d","#673d51","#edbc76"],witch:["#8e76b9","#55406e","#efc787"],king:["#d9b364","#a15b69","#fff0b1"],farmer:["#8da76e","#68784c","#e2bb83"]};
export function PixelActor({role}:{role:PixelRole}){
 const [coat,shade,trim]=COLORS[role];
 return <svg className="pixel-actor" viewBox="0 0 32 36" shapeRendering="crispEdges" aria-hidden="true">
 <ellipse cx="16" cy="33" rx="10" ry="2" fill="#261e3655"/>
 <g className="pixel-actor-body">
 <path fill="#35293f" d="M11 6h10v2h3v13h3v10h-7v2h-4v-3h-1v3h-5v-3H5V21h3V8h3z"/>
 <path fill={coat} d="M9 18h14v11H9zM6 21h3v7H6zM23 21h3v7h-3z"/>
 <path fill={shade} d="M9 26h14v3H9zM10 29h5v3h-5zM17 29h5v3h-5z"/>
 <path fill="#f2c4a0" d="M11 9h10v9H11z"/>
 <path fill="#392b45" d="M12 12h2v2h-2zM18 12h2v2h-2z"/>
 <path fill="#c17e72" d="M15 16h3v1h-3z"/>
 {role==="knight"?<g><path fill={coat} d="M10 5h12v4h3v8h-4v-7H11v7H7V9h3z"/><path fill={trim} d="M13 5h6v2h-6zM13 19h6v3h-6z"/><path fill="#b9cbd3" d="M27 9h2v15h-2zM25 22h6v2h-6z"/><path fill="#a16a4d" d="M27 24h2v5h-2z"/></g>:role==="samurai"?<g><path fill={shade} d="M9 5h14v3h3v3H6V8h3zM12 2h8v3h-8z"/><path fill={trim} d="M7 8h18v2H7zM10 21h12v2H10z"/><path fill="#d7dce0" d="M28 8h2v17h-2zM26 24h5v2h-5z"/><path fill="#795042" d="M28 26h2v5h-2z"/></g>:role==="witch"?<g><path fill={shade} d="M15 0h4v4h3v4h4v3h4v2H3v-3h7V7h3V3h2z"/><path fill={trim} d="M12 8h12v2H12zM15 19h2v3h-2z"/><path fill="#d3aa77" d="M28 10h2v22h-2z"/><path fill="#a9e0c6" d="M26 6h6v5h-6z"/></g>:role==="king"?<g><path fill={trim} d="M9 2h3v4h3V3h3v3h3V2h3v10H9z"/><path fill="#a96758" d="M15 7h3v3h-3z"/><path fill={trim} d="M9 19h14v2H9zM14 24h4v5h-4z"/><path fill="#d9b364" d="M28 9h2v22h-2zM26 7h6v4h-6z"/></g>:<g><path fill={trim} d="M11 3h10v4h4v2h4v3H3V9h4V7h4z"/><path fill="#a16b51" d="M9 8h14v2H9z"/><path fill="#e9d19b" d="M12 19h3v10h-3zM18 19h3v10h-3z"/><path fill="#a16a4d" d="M28 8h2v23h-2z"/><path fill="#a9bfd0" d="M25 5h7v5h-7z"/></g>}
 </g></svg>;
}
export function PixelWeather({variant="leaves"}:{variant?:"leaves"|"stars"|"rain"|"steam"}){
 return <div className={"pixel-weather pixel-weather--"+variant} aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i} style={{left:((i*37+11)%100)+"%",animationDelay:-(i*1.7)+"s",animationDuration:(9+i%4*2)+"s"}}/>)}</div>;
}
export function sceneRole(topic:ExploreTopic):PixelRole{
 return ({"Đời sống":"farmer","Du lịch":"samurai","Văn học":"witch","Công nghệ":"knight","Pháp lý & xã hội":"king","Triết học":"samurai"} as const)[topic];
}
export function PixelSceneCompanion({topic}:{topic:ExploreTopic}){
 return <div className="pixel-scene-layer" aria-hidden="true"><PixelWeather variant={topic==="Du lịch"?"leaves":topic==="Văn học"?"stars":topic==="Đời sống"?"steam":"stars"}/><PixelActor role={sceneRole(topic)}/></div>;
}

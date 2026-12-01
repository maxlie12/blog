import { ImageResponse } from "next/og";
import { createElement, type CSSProperties, type ReactNode } from "react";
const allowed = new Set(["180","192","512"]);
const box=(style:CSSProperties,...children:ReactNode[])=>createElement("div",{style:{display:"flex",...style}},...children);
export async function GET(_request:Request,{params}:{params:Promise<{size:string}>}) {
 const {size:raw}=await params;
 if(!allowed.has(raw))return new Response("Not found",{status:404});
 const size=Number(raw);
 return new ImageResponse(box({position:"relative",width:"100%",height:"100%",background:"#30243e"},
  box({position:"absolute",left:"16%",top:"16%",width:"68%",height:"68%",background:"#785c8d",border:"8px solid #eeb964",borderRadius:"12%"}),
  box({position:"absolute",left:"24%",top:"32%",width:"52%",height:"36%",background:"#f5cf83",border:"6px solid #392b45"},
    box({width:"50%",height:"100%",background:"#fff0c9",borderRight:"6px solid #392b45"}),
    box({width:"50%",height:"100%",background:"#f2d18e"})),
  ...[41,49,57].flatMap(top=>[31,55].map(left=>box({position:"absolute",left:left+"%",top:top+"%",width:"14%",height:"2%",background:"#a77a62"})))
 ),{width:size,height:size,headers:{"Cache-Control":"public, max-age=86400"}});
}

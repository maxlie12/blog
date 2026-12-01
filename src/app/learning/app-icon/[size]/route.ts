import { ImageResponse } from "next/og";
const allowed = new Set(["180","192","512"]);
export async function GET(_request:Request,{params}:{params:Promise<{size:string}>}) {
 const {size:raw}=await params;
 if(!allowed.has(raw))return new Response("Not found",{status:404});
 const size=Number(raw);
 return new ImageResponse(
  {type:"div",props:{style:{display:"flex",position:"relative",width:"100%",height:"100%",background:"#30243e",alignItems:"center",justifyContent:"center"},children:[
   {type:"div",props:{style:{display:"flex",position:"absolute",width:"68%",height:"68%",background:"#785c8d",border:"8px solid #eeb964",borderRadius:"12%"}}},
   {type:"div",props:{style:{display:"flex",position:"absolute",left:"24%",top:"32%",width:"52%",height:"36%",background:"#f5cf83",border:"6px solid #392b45",flexDirection:"row"},children:[
    {type:"div",props:{style:{display:"flex",width:"50%",height:"100%",background:"#fff0c9",borderRight:"6px solid #392b45"}}},
    {type:"div",props:{style:{display:"flex",width:"50%",height:"100%",background:"#f2d18e"}}}
   ]}},
   ...[41,49,57].flatMap(top=>[31,55].map(left=>({type:"div",props:{style:{display:"flex",position:"absolute",left:left+"%",top:top+"%",width:"14%",height:"2%",background:"#a77a62"}}})))
  ]}}, {width:size,height:size,headers:{"Cache-Control":"public, max-age=86400"}});
}

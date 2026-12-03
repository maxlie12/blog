import "./feedback.js";
import {demoKinds,effects} from "./effects.js";
const labels={save:"Lưu task",focus:"Tập trung",blocked:"Bị chặn",taskDone:"Task hoàn tất",complete:"Bài hoàn tất",success:"Hoa nở",book:"Mở sách",listen:"Nghe"};
const stage=document.getElementById("stage"),status=document.getElementById("status");
for(const kind of demoKinds){
 const button=document.createElement("button");button.type="button";button.textContent=labels[kind];
 const name=document.createElement("small");name.textContent=effects[kind].mod.meta.name;button.append(name);
 button.addEventListener("click",()=>{stage.scrollIntoView({block:"nearest"});const r=stage.getBoundingClientRect();const accepted=!document.dispatchEvent(new CustomEvent("max-pixelfx-play",{cancelable:true,detail:{kind,x:r.left+r.width/2,y:r.top+r.height/2}}));status.textContent=accepted?"Đang thử: "+name.textContent:"Hiệu ứng đang tắt hoặc không khả dụng.";});
 document.getElementById("choices").append(button);
}

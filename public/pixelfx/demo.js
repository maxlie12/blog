import "./feedback.js";
import {demoKinds,effects} from "./effects.js";
import {catalog} from "./catalog.js";
const labels={save:"Lưu task",focus:"Tập trung",blocked:"Bị chặn",taskDone:"Task hoàn tất",complete:"Bài hoàn tất",success:"Hoa nở",book:"Mở sách",listen:"Nghe"};
const stage=document.getElementById("stage"),status=document.getElementById("status");
for(const kind of demoKinds){
 const button=document.createElement("button");button.type="button";button.textContent=labels[kind];
 const name=document.createElement("small");name.textContent=effects[kind].mod.meta.name;button.append(name);
 button.addEventListener("click",()=>{stage.scrollIntoView({block:"nearest"});const r=stage.getBoundingClientRect();const accepted=!document.dispatchEvent(new CustomEvent("max-pixelfx-play",{cancelable:true,detail:{kind,x:r.left+r.width/2,y:r.top+r.height/2}}));status.textContent=accepted?"Đang thử: "+name.textContent:"Hiệu ứng đang tắt hoặc không khả dụng.";});
 document.getElementById("choices").append(button);
}
const groups = {reward:"Phần thưởng", discovery:"Khám phá", focus:"Tập trung", calm:"Thư giãn", travel:"Chuyển cảnh"};
for (const [group,ids] of Object.entries(catalog)) {
 const list = document.createElement("section");
 const heading = document.createElement("h2");
 heading.textContent = groups[group];
 list.append(heading);
 for (const id of ids) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = id.split("/")[1].replaceAll("-"," ");
  button.addEventListener("click",()=>{
   if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    status.textContent="Thiết bị đang bật giảm chuyển động.";
    return;
   }
   stage.scrollIntoView({block:"nearest"});
   const box=stage.getBoundingClientRect();
   document.dispatchEvent(new CustomEvent("max-pixelfx-catalog",{detail:{id,x:box.left+box.width/2,y:box.top+box.height/2}}));
   status.textContent="Đang thử "+button.textContent;
  });
  list.append(button);
 }
 document.getElementById("choices").append(list);
}

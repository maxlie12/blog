"use client";
import { useEffect, useState } from "react";
export function LearningInstall(){
 const [installed,setInstalled]=useState(false);
 const [ios,setIos]=useState(false);
 useEffect(()=>{
  const standalone=window.matchMedia("(display-mode: standalone)");
  const update=()=>setInstalled(standalone.matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone));
  const timer=window.setTimeout(()=>{update();setIos(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1));},0);
  standalone.addEventListener("change",update);
  if("serviceWorker" in navigator&&window.isSecureContext)navigator.serviceWorker.register("/max-learning-sw.js",{scope:"/learning"}).catch(()=>{});
  return ()=>{window.clearTimeout(timer);standalone.removeEventListener("change",update);};
 },[]);
 if(installed)return null;
 return <details className="retro-install"><summary>Cài Max Learning trên điện thoại</summary><p>{ios?"Safari → Chia sẻ → Thêm vào MH chính → Mở dưới dạng ứng dụng web.":"Mở menu trình duyệt và chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính nếu được hỗ trợ."}</p><small>Bản web app cần mạng để tải bài mới. Chưa phải ứng dụng App Store.</small></details>;
}

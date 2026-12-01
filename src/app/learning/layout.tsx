import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { RetroLearningShell } from "@/components/RetroLearningShell";
import "./retro.css";

export const metadata: Metadata = {
 manifest:"/learning-app.webmanifest",
 applicationName:"Max Learning",
 appleWebApp:{capable:true,title:"Max Learning",statusBarStyle:"default"},
 icons:{apple:[{url:"/learning/app-icon/180",sizes:"180x180",type:"image/png"}]}
};
export const viewport:Viewport={themeColor:"#30243e",viewportFit:"cover"};
export default function LearningLayout({children}:{children:ReactNode}) {
  return <RetroLearningShell>{children}</RetroLearningShell>;
}

import type { ReactNode } from "react";
import { RetroLearningShell } from "@/components/RetroLearningShell";
import "./retro.css";

export default function LearningLayout({children}:{children:ReactNode}) {
  return <RetroLearningShell>{children}</RetroLearningShell>;
}

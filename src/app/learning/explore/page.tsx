import type { Metadata } from "next";
import { ReadExplore } from "@/components/ReadExplore";

export const metadata: Metadata = { title: "Read & Explore | Learning" };

export default function ExplorePage() {
  return <ReadExplore />;
}

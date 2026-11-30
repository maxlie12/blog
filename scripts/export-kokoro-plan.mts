import { createHash } from "node:crypto";
import { allExploreAudioPlans, audioSignature } from "../src/lib/readExploreAudio.ts";
import { EXPLORE_DEMO } from "../src/lib/readExplore.ts";
const plans = allExploreAudioPlans("kokoro").map(plan => {
  const signature = audioSignature(plan);
  const hash = createHash("sha256").update(signature).digest("hex").slice(0, 16);
  return { ...plan, signature, file: "/learning-audio/" + EXPLORE_DEMO.id + "/" + plan.key + "-" + hash + ".mp3" };
});
console.log(JSON.stringify(plans));

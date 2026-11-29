import { EXPLORE_DEMO, type ExploreMode, type ExploreLine } from "./readExplore.ts";

export type ExploreLocale = "en-US" | "en-GB" | "zh-CN";
export type AudioSegment = { text: string; voice: string; rate: number; pauseMs: number };
export type AudioPlan = { key: string; locale: ExploreLocale; segments: AudioSegment[] };
export type AudioAsset = { signature: string; file: string; provider: "azure-neural" };
export type AudioManifest = Record<string, AudioAsset>;

// Prebuilt Standard Neural voices. A character has a fixed voice within a locale;
// speaking pace reflects the communicative context, not a guess about the person's age.
const VOICES = {
  "en-US": { reading: "en-US-JennyNeural", story: "en-US-AriaNeural", female: "en-US-JennyNeural", male: "en-US-GuyNeural" },
  "en-GB": { reading: "en-GB-SoniaNeural", story: "en-GB-LibbyNeural", female: "en-GB-SoniaNeural", male: "en-GB-RyanNeural" },
  "zh-CN": { reading: "zh-CN-XiaoxiaoNeural", story: "zh-CN-XiaoyiNeural", female: "zh-CN-XiaoxiaoNeural", male: "zh-CN-YunxiNeural" },
} as const;

export function contextualPace(locale: ExploreLocale, mode: ExploreMode): number {
  if (locale === "zh-CN") return mode === "dialogue" ? 0.88 : 0.84;
  return mode === "reading" ? 0.94 : 1;
}

export function exploreAudioPlan(locale: ExploreLocale, mode: ExploreMode, lineIndex?: number): AudioPlan {
  const track = EXPLORE_DEMO.tracks[locale === "zh-CN" ? "zh" : "en"];
  const lines: ExploreLine[] = track[mode];
  if (lineIndex !== undefined && (mode !== "dialogue" || !Number.isInteger(lineIndex) || !lines[lineIndex])) throw new Error("Invalid dialogue line");
  const selection = lineIndex === undefined ? lines : [lines[lineIndex]];
  const voice = VOICES[locale];
  const segments = selection.map((line, i) => {
    const person = track.characters.find(p => p.name === line.speaker);
    const chosen = mode === "dialogue" && person ? voice[person.gender] : mode === "story" ? voice.story : voice.reading;
    return { text: line.text, voice: chosen, rate: contextualPace(locale, mode), pauseMs: i === selection.length - 1 ? 0 : mode === "dialogue" ? 300 : 420 };
  });
  return { key: locale + "-" + mode + (lineIndex === undefined ? "" : "-" + lineIndex), locale, segments };
}

export function audioSignature(plan: AudioPlan): string {
  return JSON.stringify([1, plan.locale, plan.segments]);
}

export function resolveExploreAudio(plan: AudioPlan, manifest: AudioManifest): AudioAsset | undefined {
  const asset = manifest[plan.key];
  if (!asset || asset.provider !== "azure-neural" || asset.signature !== audioSignature(plan)) return;
  const prefix = "/learning-audio/" + EXPLORE_DEMO.id + "/" + plan.key + "-";
  if (!asset.file.startsWith(prefix) || !/^[a-f0-9]{16}\.mp3$/.test(asset.file.slice(prefix.length))) return;
  return asset;
}

export function allExploreAudioPlans(): AudioPlan[] {
  const locales: ExploreLocale[] = ["en-US", "en-GB", "zh-CN"];
  return locales.flatMap(locale => {
    const track = EXPLORE_DEMO.tracks[locale === "zh-CN" ? "zh" : "en"];
    return [exploreAudioPlan(locale, "reading"), exploreAudioPlan(locale, "story"), exploreAudioPlan(locale, "dialogue"),
      ...track.dialogue.map((_, i) => exploreAudioPlan(locale, "dialogue", i))];
  });
}

const XML_ENTITIES: Record<string, string> = { "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" };
const escapeXml = (text: string) => text.replace(/[<>&"']/g, char => XML_ENTITIES[char]);

export function azureSsml(plan: AudioPlan): string {
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="' + plan.locale + '">' +
    plan.segments.map(segment => '<voice name="' + escapeXml(segment.voice) + '"><prosody rate="' + Math.round((segment.rate - 1) * 100) + '%">' + escapeXml(segment.text) + '</prosody>' +
      (segment.pauseMs ? '<break time="' + segment.pauseMs + 'ms"/>' : '') + '</voice>').join("") + '</speak>';
}

import type { AudioManifest } from "./readExploreAudio.ts";

// JSON imports infer string, not literal provider types. Narrow each entry
// explicitly so real generated manifests compile and malformed assets are ignored.
export function parseExploreAudioManifest(raw: unknown): AudioManifest {
  const result: AudioManifest = Object.create(null);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return result;
  for (const [key, value] of Object.entries(raw)) {
    if (!value || typeof value !== "object") continue;
    const { signature, file, provider } = value as Record<string, unknown>;
    if (typeof signature !== "string" || typeof file !== "string" || (provider !== "kokoro" && provider !== "azure-neural")) continue;
    result[key] = { signature, file, provider };
  }
  return result;
}

const VOICE_NAMES: Record<string, string> = {
  af_heart: "Heart", af_bella: "Bella", am_michael: "Michael",
  bf_emma: "Emma", bf_isabella: "Isabella", bm_george: "George",
  zf_001: "Voice 001", zf_002: "Voice 002", zm_010: "Voice 010",
};

export function exploreVoiceName(id: string): string {
  return VOICE_NAMES[id] ?? id;
}

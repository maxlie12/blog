// Owner-only pre-render command. Never run from a public request, CI or deployment.
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { allExploreAudioPlans, audioSignature, azureSsml, type AudioManifest } from "../src/lib/readExploreAudio.ts";
import { EXPLORE_DEMO } from "../src/lib/readExplore.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifestPath = resolve(root, "src/lib/readExploreAudioManifest.json");
const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as AudioManifest;
const plans = allExploreAudioPlans("azure-neural");
const generate = process.argv.includes("--generate");
const keys = process.argv.filter(arg => arg.startsWith("--locale="));
if (keys.length > 1 || keys.some(arg => !["--locale=en-US", "--locale=en-GB", "--locale=zh-CN"].includes(arg))) throw new Error("Invalid locale");
const selected = plans.filter(plan => !keys.length || keys[0] === "--locale=" + plan.locale);
const missing = [];
for (const plan of selected) {
  const signature = audioSignature(plan);
  const hash = createHash("sha256").update(signature).digest("hex").slice(0, 16);
  const file = "/learning-audio/" + EXPLORE_DEMO.id + "/" + plan.key + "-" + hash + ".mp3";
  const path = resolve(root, "public" + file);
  const existing = await stat(path).catch(() => null);
  if (manifest[plan.key]?.signature === signature && manifest[plan.key]?.file === file && existing?.isFile() && existing.size > 0) continue;
  missing.push({ plan, signature, file, path });
}
const count = missing.reduce((total, item) => total + item.plan.segments.reduce((n, s) => n + s.text.length, 0), 0);
console.log("New clips:", missing.length, "estimated input characters:", count);
if (!generate) {
  console.log("Dry run only. No network requests or fees. Use --generate only with an owner-configured F0 resource.");
} else if (missing.length) {
  if (count > 20_000) throw new Error("Per-run 20,000-character safety cap exceeded");
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region || !/^[a-z0-9]+$/.test(region) || process.env.AZURE_SPEECH_F0_CONFIRMED !== "yes") {
    throw new Error("Configure your Azure F0 Speech key and region locally; explicitly set AZURE_SPEECH_F0_CONFIRMED=yes after verifying the tier. Do not commit credentials.");
  }
  // This is a local estimate, not verification of the remaining Azure account quota.
  for (const item of missing) {
    const response = await fetch("https://" + region + ".tts.speech.microsoft.com/cognitiveservices/v1", {
      method: "POST", headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3" },
      body: azureSsml(item.plan), signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error("Azure synthesis failed (" + response.status + "); stopped without retries.");
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || !(response.headers.get("content-type") ?? "").startsWith("audio/")) throw new Error("Expected audio; stopped.");
    await mkdir(dirname(item.path), { recursive: true });
    await writeFile(item.path + ".tmp", bytes);
    await rename(item.path + ".tmp", item.path);
    manifest[item.plan.key] = { signature: item.signature, file: item.file, provider: "azure-neural" };
    await writeFile(manifestPath + ".tmp", JSON.stringify(manifest, null, 2) + "\n");
    await rename(manifestPath + ".tmp", manifestPath);
    console.log("Created", item.plan.key, bytes.length, "bytes");
  }
  console.log("Listen to every generated clip and check provider terms before publishing original lesson audio. No learner data.");
}

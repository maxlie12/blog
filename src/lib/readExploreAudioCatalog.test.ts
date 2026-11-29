import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { allExploreAudioPlans, resolveExploreAudio } from "./readExploreAudio.ts";
import { parseExploreAudioManifest, exploreVoiceName } from "./readExploreAudioCatalog.ts";

test("actual published Kokoro manifest resolves every prepared asset", () => {
  const raw = JSON.parse(readFileSync(new URL("./readExploreAudioManifest.json", import.meta.url), "utf8"));
  const manifest = parseExploreAudioManifest(raw);
  const plans = allExploreAudioPlans();
  assert.equal(plans.length, 24);
  assert.equal(Object.keys(manifest).length, plans.length);
  for (const plan of plans) {
    const asset = resolveExploreAudio(plan, manifest);
    assert.ok(asset, plan.key);
    assert.equal(asset.provider, "kokoro");
    assert.ok(statSync(new URL("../../public" + asset.file, import.meta.url)).size > 1000);
  }
});
test("reject invalid providers or malformed catalog entries", () => {
  const parsed = parseExploreAudioManifest({ bad: { signature: "x", file: "x", provider: "unknown" }, broken: null, valid: { signature: "s", file: "f", provider: "kokoro" } });
  assert.deepEqual(Object.keys(parsed), ["valid"]);
  assert.equal(exploreVoiceName("bf_emma"), "Emma");
});

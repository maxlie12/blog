import test from "node:test";
import assert from "node:assert/strict";
import { allExploreAudioPlans, audioSignature, azureSsml, exploreAudioPlan, resolveExploreAudio, type AudioManifest } from "./readExploreAudio.ts";

test("three locales, all modes, stable distinct character voices in full and single dialogue", () => {
  const plans = allExploreAudioPlans();
  assert.equal(new Set(plans.map(p => p.key)).size, plans.length);
  for (const locale of ["en-US", "en-GB", "zh-CN"] as const) {
    const full = exploreAudioPlan(locale, "dialogue");
    assert.equal(new Set(full.segments.map(s => s.voice)).size, 2);
    full.segments.forEach((segment, i) => {
      const clip = exploreAudioPlan(locale, "dialogue", i).segments[0];
      assert.equal(clip.voice, segment.voice);
      assert.equal(clip.text, segment.text);
      assert.equal(clip.rate, segment.rate);
    });
    assert.notEqual(exploreAudioPlan(locale, "reading").segments[0].voice, exploreAudioPlan(locale, "story").segments[0].voice);
    assert.equal(full.provider, "kokoro");
    assert.ok(full.segments.every(s => s.voice.startsWith(({ "en-US": "a", "en-GB": "b", "zh-CN": "z" })[locale])));
  }
  assert.throws(() => exploreAudioPlan("en-US", "dialogue", 99));
});
test("manifest must match exact content, voices and safe local path", () => {
  const plan = exploreAudioPlan("en-GB", "dialogue");
  const asset = { signature: audioSignature(plan), file: "/learning-audio/tea-welcome-v1/" + plan.key + "-1234567890abcdef.mp3", provider: "kokoro" as const };
  const manifest: AudioManifest = { [plan.key]: asset };
  assert.equal(resolveExploreAudio(plan, manifest), asset);
  assert.equal(resolveExploreAudio({ ...plan, segments: [{ ...plan.segments[0], text: "Changed" }] }, manifest), undefined);
  assert.equal(resolveExploreAudio(plan, { [plan.key]: { ...asset, file: "https://example.com/audio.mp3" } }), undefined);
  assert.equal(resolveExploreAudio(plan, {}), undefined);
});
test("SSML escapes text and includes voice turns and pauses", () => {
  const plan = exploreAudioPlan("zh-CN", "dialogue", undefined, "azure-neural");
  assert.match(azureSsml(plan), /XiaoxiaoNeural/);
  assert.match(azureSsml(plan), /YunxiNeural/);
  assert.match(azureSsml(plan), /<break time="300ms"\/>/);
  assert.match(azureSsml({ ...plan, segments: [{ ...plan.segments[0], text: "<tea> & water" }] }), /&lt;tea&gt; &amp; water/);
});

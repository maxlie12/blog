import test from "node:test";
import assert from "node:assert/strict";
import { EXPLORE_DEMO, type ExploreMode } from "./readExplore.ts";

test("both language tracks contain all three modes, translations and active output", () => {
  const modes: ExploreMode[] = ["reading", "story", "dialogue"];
  for (const [lang, track] of Object.entries(EXPLORE_DEMO.tracks)) {
    for (const mode of modes) {
      assert.ok(track[mode].length >= 3);
      for (const line of track[mode]) {
        assert.ok(line.text.trim() && line.vi.trim());
        if (lang === "zh") assert.ok("pinyin" in line && line.pinyin);
      }
    }
    assert.ok(new Set(track.dialogue.map(line => line.speaker)).size >= 2);
    assert.ok(track.prompt && track.model && track.phrases.length >= 3);
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { EXPLORE_DEMO, assignExploreVoices, type ExploreMode } from "./readExplore.ts";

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

test("expanded reading, sourced reference and reusable dialogue keywords", () => {
  assert.ok(EXPLORE_DEMO.reference.url.startsWith("https://ich.unesco.org/"));
  assert.ok(EXPLORE_DEMO.tracks.en.reading.map(line => line.text).join(" ").split(/\s+/).length >= 250);
  assert.ok(EXPLORE_DEMO.tracks.zh.reading.map(line => line.text).join("").match(/\p{Script=Han}/gu)!.length >= 80);
  for (const track of Object.values(EXPLORE_DEMO.tracks)) {
    assert.ok(track.keywords.length >= 5);
    for (const word of track.keywords) {
      assert.ok(word.meaning && word.explanation && word.example && word.exampleVi);
      assert.ok(track.dialogue.some(line => line.text.toLowerCase().includes(word.term.toLowerCase())));
    }
  }
});

test("dialogue casts have named speakers and stable distinct voices even for one-line playback", () => {
  for (const track of Object.values(EXPLORE_DEMO.tracks)) {
    assert.equal(track.characters.length, 2);
    for (const line of track.dialogue) assert.ok(track.characters.some(person => person.name === line.speaker));
  }
  const cast = EXPLORE_DEMO.tracks.en.characters;
  const male = { name: "Daniel", voiceURI: "m", lang: "en-GB" };
  const female = { name: "Kate", voiceURI: "f", lang: "en-GB" };
  const assignments = assignExploreVoices(cast, [male, female]);
  assert.equal(assignments.get("Linh"), female);
  assert.equal(assignments.get("James"), male);
  const shared = assignExploreVoices(cast, [male]);
  assert.equal(shared.get("Linh"), shared.get("James"));
  const unknown = assignExploreVoices(cast, [{ ...male, name: "Unknown A" }, { ...female, name: "Unknown B" }]);
  assert.notEqual(unknown.get("Linh")?.voiceURI, unknown.get("James")?.voiceURI);
  assert.equal(assignExploreVoices(cast, []).size, 0);
});

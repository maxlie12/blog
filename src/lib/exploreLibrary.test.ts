import test from "node:test";
import assert from "node:assert/strict";
import { EXPLORE_LIBRARY, dailyExploreLesson } from "./exploreLibrary.ts";
test("ordered extensible library has source, context, and complete EN/ZH learning material",()=>{
  assert.ok(EXPLORE_LIBRARY.length>=8);
  assert.equal(new Set(EXPLORE_LIBRARY.map(l=>l.id)).size,EXPLORE_LIBRARY.length);
  EXPLORE_LIBRARY.forEach((lesson,i)=>{
    assert.equal(lesson.day,i+1);
    assert.ok(Number.isInteger(lesson.difficulty)&&lesson.difficulty>=1&&lesson.difficulty<=5);
    if(i>0&&i<6)assert.ok(lesson.difficulty>=EXPLORE_LIBRARY[i-1].difficulty);
    assert.ok(lesson.reference.url.startsWith("https://")&&lesson.setting&&lesson.bridge);
    for(const [lang,track] of Object.entries(lesson.tracks)){
      assert.ok(track.reading.length>=3&&track.story.length>=3&&track.dialogue.length>=4);
      for(const line of [...track.reading,...track.story,...track.dialogue]){assert.ok(line.text&&line.vi);if(lang==="zh")assert.ok(line.pinyin);}
      for(const line of track.dialogue)assert.ok(track.characters.some(c=>c.name===line.speaker));
      for(const word of track.keywords)assert.ok((i<6?track.dialogue:[...track.reading,...track.story,...track.dialogue]).some(l=>l.text.toLowerCase().includes(word.term.toLowerCase())),word.term);
    }
  });
  assert.equal(dailyExploreLesson("2026-11-29").day,1);
  assert.equal(dailyExploreLesson("2026-11-30").topic,"Du lịch");
  assert.equal(dailyExploreLesson("2026-12-02").topic,"Công nghệ");
  assert.equal(dailyExploreLesson("2026-12-05").id,"mountain-letter-v1");
  assert.equal(dailyExploreLesson("2026-12-06").id,"prototype-demo-v1");
  assert.equal(dailyExploreLesson("2099-01-01").day,EXPLORE_LIBRARY.length);
});

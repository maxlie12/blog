import test from "node:test";
import assert from "node:assert/strict";
import {dayOffset,trialMode,parseTrial,previousRecall,summarizeTrial,upsertTrialDay,type StudyTrial,type TrialDay} from "./studyModeTrial.ts";
const start="2026-12-01";
const base:TrialDay={date:start,mode:"immersive",minutes:20,completed:1,words:["one","two","three","four","five"],recall:null,switched:false,ease:4};
test("14-day allocation is balanced and crosses month boundaries",()=>{
 assert.equal(dayOffset("2026-12-29","2027-01-05"),7);
 assert.equal(Array.from({length:14},(_,i)=>trialMode(i)).filter(m=>m==="focus").length,7);
});
test("delayed recall is attributed to the original mode, not recall-day mode",()=>{
 const trial:StudyTrial={version:1,start,days:[base,{...base,date:"2026-12-08",mode:"focus",words:[],recall:3}]};
 assert.equal(previousRecall(trial,"2026-12-08")?.date,start);
 assert.equal(previousRecall(trial,"2026-12-09"),undefined);
 const [immersive,focus]=summarizeTrial(trial);
 assert.equal(immersive.recallCorrect,3);
 assert.equal(immersive.recallCount,1);
 assert.equal(focus.recallCount,0);
});
test("mixed-mode days excluded, missing days not treated as zero, updates replace same date",()=>{
 let trial:StudyTrial={version:1,start,days:[base]};
 trial=upsertTrialDay(trial,{...base,switched:true});
 assert.equal(trial.days.length,1);
 assert.equal(summarizeTrial(trial)[0].days,0);
 assert.equal(summarizeTrial(trial)[1].ease,null);
});
test("corrupt or invalid trial data is rejected",()=>{
 assert.equal(parseTrial("{"),null);
 assert.equal(parseTrial(JSON.stringify({version:1,start:"2026-02-30",days:[]})),null);
 assert.deepEqual(parseTrial(JSON.stringify({version:1,start,days:[base,{...base,minutes:-1}]}))?.days,[base]);
});

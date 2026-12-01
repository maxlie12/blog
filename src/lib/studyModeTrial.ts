export type StudyMode="focus"|"immersive";
export type TrialDay={date:string;mode:StudyMode;minutes:number;completed:number;words:string[];recall:number|null;switched:boolean;ease:number};
export type StudyTrial={version:1;start:string;days:TrialDay[]};
export const TRIAL_KEY="learning-mode-trial-v1";
export function dayOffset(start:string,date:string){return Math.round((Date.parse(date+"T00:00:00Z")-Date.parse(start+"T00:00:00Z"))/86400000);}
export function validDate(date:unknown):date is string{
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 const t=Date.parse(date+"T00:00:00Z");return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===date;
}
export function trialMode(day:number):StudyMode{return day%2===0?"immersive":"focus";}
export function parseTrial(raw:string|null):StudyTrial|null{
 try{const t=JSON.parse(raw??"null");if(t?.version!==1||!validDate(t.start)||!Array.isArray(t.days))return null;
 const seen=new Set<string>();const days:TrialDay[]=t.days.filter((d:TrialDay)=>{if(!d||!validDate(d.date)||dayOffset(t.start,d.date)<0||dayOffset(t.start,d.date)>13||seen.has(d.date)||!["focus","immersive"].includes(d.mode)||!Number.isInteger(d.minutes)||d.minutes<0||d.minutes>180||!Number.isInteger(d.completed)||d.completed<0||d.completed>100||!Array.isArray(d.words)||d.words.length>5||!d.words.every(w=>typeof w==="string"&&w.length>0&&w.length<=100)||!(d.recall===null||Number.isInteger(d.recall)&&d.recall>=0&&d.recall<=5)||typeof d.switched!=="boolean"||!Number.isInteger(d.ease)||d.ease<1||d.ease>5)return false;seen.add(d.date);return true;});return {version:1,start:t.start,days};
 }catch{return null;}
}
export function previousRecall(trial:StudyTrial,date:string){return trial.days.find(d=>dayOffset(d.date,date)===7&&d.words.length===5);}
export function summarizeTrial(trial:StudyTrial,today?:string){
 return (["immersive","focus"] as const).map(mode=>{
 const assigned=trial.days.filter(d=>d.mode===mode&&!d.switched&&(!today||d.date<=today));
 const recall=assigned.flatMap(d=>{if(d.words.length!==5)return [];const later=trial.days.find(x=>dayOffset(d.date,x.date)===7&&(!today||x.date<=today));return later?.recall!=null?[later.recall]:[];});
 return {mode,days:assigned.length,minutes:assigned.reduce((s,d)=>s+d.minutes,0),completed:assigned.reduce((s,d)=>s+d.completed,0),ease:assigned.length?assigned.reduce((s,d)=>s+d.ease,0)/assigned.length:null,recallCount:recall.length,recallCorrect:recall.reduce((s,n)=>s+n,0)};
 });
}
export function upsertTrialDay(trial:StudyTrial,day:TrialDay):StudyTrial{return {...trial,days:[...trial.days.filter(d=>d.date!==day.date),day].sort((a,b)=>a.date.localeCompare(b.date))};}

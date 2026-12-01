"use client";
import {useEffect,useState} from "react";
import {dateInLearningTimezone,getLocalLanguageActivity} from "@/lib/localLearningProgress";
import {readProfileStorage,writeProfileStorage} from "@/lib/learnerProfiles";
import {useLearnerProfile} from "@/lib/useLearnerProfile";
import {TRIAL_KEY,parseTrial,dayOffset,trialMode,previousRecall,summarizeTrial,upsertTrialDay,type StudyTrial,type StudyMode} from "@/lib/studyModeTrial";
export function StudyModeTrial({mode,onMode}:{mode:StudyMode;onMode:(mode:StudyMode)=>void}){
 const learner=useLearnerProfile();
 const [trial,setTrial]=useState<StudyTrial|null>(null);
 const [today,setToday]=useState("");
 const [ready,setReady]=useState(false);
 const [message,setMessage]=useState("");
 useEffect(()=>{const timer=window.setTimeout(()=>{setToday(dateInLearningTimezone());try{setTrial(parseTrial(readProfileStorage(TRIAL_KEY,learner.id)));}catch{setTrial(null);}setReady(true);},0);return()=>window.clearTimeout(timer);},[learner.id]);
 function save(next:StudyTrial){try{writeProfileStorage(TRIAL_KEY,JSON.stringify(next),learner.id);setTrial(next);setMessage("Đã lưu trên thiết bị này.");return true;}catch{setMessage("Không lưu được. Kiểm tra bộ nhớ trình duyệt.");return false;}}
 if(!ready)return null;
 const day=trial?dayOffset(trial.start,today):-1;
 return <details className="study-trial"><summary>Thử nghiệm 14 ngày · học tốt hơn hay chỉ vui hơn?</summary>
 <p>So sánh cùng nội dung học, xen kẽ hai chế độ. Dữ liệu ở máy, theo hồ sơ, không gửi đi đâu. Không tự tính điểm trình độ.</p>
 {!trial?<button type="button" className="button button--primary" onClick={()=>{const start=dateInLearningTimezone();setToday(start);if(save({version:1,start,days:[]}))onMode(trialMode(0));}}>Bắt đầu thử nghiệm</button>:<>
 <p>Bắt đầu: {trial.start} · {day>=14?"Đã hết 14 ngày":day<0?"Ngày thiết bị không hợp lệ":`Ngày ${day+1}/14 · đề xuất ${trialMode(day)==="focus"?"Focus":"Immersive"}`}</p>
 {day>=0&&day<14&&<><button type="button" className="button button--ghost" onClick={()=>onMode(trialMode(day))}>Dùng chế độ hôm nay</button><TrialEntry key={learner.id+today} trial={trial} today={today} mode={mode} onSave={entry=>save(upsertTrialDay(trial,entry))}/></>}
 <div className="study-trial-results">{summarizeTrial(trial,today).map(r=><section key={r.mode}><h4>{r.mode==="focus"?"Focus":"Immersive"}</h4><p>{r.days} ngày ghi nhận · {r.minutes} phút tự báo cáo · {r.completed} lượt Done/ôn đã ghi</p><p>Dễ tập trung: {r.ease===null?"—":r.ease.toFixed(1)+"/5"}</p><p>Nhớ sau 7 ngày: {r.recallCount?r.recallCorrect+"/"+r.recallCount*5+" từ (tự chấm)":"Chưa đủ dữ liệu"}</p></section>)}</div>
 <small>Không tính ngày đổi chế độ vào so sánh; ngày bỏ qua không được coi là 0. Chỉ ôn sau đúng 7 ngày, với 5 từ ghi ở ngày đầu. Nội dung, giờ học và sự tự chấm có thể gây sai lệch.</small>
 </>}
 <p role="status">{message}</p></details>;
}
function TrialEntry({trial,today,mode,onSave}:{trial:StudyTrial;today:string;mode:StudyMode;onSave:(day:StudyTrial["days"][number])=>boolean}){
 const old=trial.days.find(d=>d.date===today);
 const [minutes,setMinutes]=useState(old?.minutes??20);
 const [ease,setEase]=useState(old?.ease??3);
 const [words,setWords]=useState(old?.words.join("\n")??"");
 const [recall,setRecall]=useState<number|null>(old?.recall??null);
 const [switched,setSwitched]=useState(old?.switched??false);
 const [reveal,setReveal]=useState(false);
 const prior=previousRecall(trial,today);
 return <form className="study-trial-entry" onSubmit={e=>{e.preventDefault();const current=dateInLearningTimezone();if(current!==today)return;const terms=[...new Set(words.split("\n").map(w=>w.trim()).filter(Boolean))].slice(0,5);const completed=["en","zh","ja"].reduce((n,l)=>n+(getLocalLanguageActivity(l,1)[0]?.count??0),0);onSave({date:today,mode,minutes,completed:Math.min(100,completed),words:terms,recall:prior?recall:null,switched:switched||mode!==trialMode(dayOffset(trial.start,today)),ease});}}>
 <label>Phút học thực tế <input type="number" min="0" max="180" required value={minutes} onChange={e=>setMinutes(Number(e.target.value))}/></label>
 <label>Mức dễ tập trung <select value={ease} onChange={e=>setEase(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}/5</option>)}</select></label>
 <label><input type="checkbox" checked={switched} onChange={e=>setSwitched(e.target.checked)}/> Hôm nay dùng cả hai chế độ / học ngoài chế độ đề xuất</label>
 {dayOffset(trial.start,today)<7&&<label>5 từ cần kiểm tra sau 7 ngày (mỗi dòng 1 từ hoặc cụm, không kèm nghĩa)<textarea rows={5} maxLength={500} value={words} onChange={e=>setWords(e.target.value)}/></label>}
 {prior&&<section><p>Nhớ lại nghĩa hoặc đặt câu với 5 từ của 7 ngày trước. Tự kiểm tra bằng từ điển/bài gốc sau khi trả lời.</p><button type="button" className="button button--ghost" onClick={()=>setReveal(v=>!v)}>{reveal?"Ẩn từ":"Mở 5 từ kiểm tra"}</button>{reveal&&<ol>{prior.words.map(w=><li key={w}>{w}</li>)}</ol>}<label>Số từ nhớ đúng<select value={recall??""} onChange={e=>setRecall(e.target.value===""?null:Number(e.target.value))}><option value="">Chưa kiểm tra</option>{[0,1,2,3,4,5].map(n=><option key={n} value={n}>{n}/5</option>)}</select></label></section>}
 <button type="submit" className="button button--primary">Lưu kết quả hôm nay</button></form>;
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RatePicker, stopSpeech, useSpeechSupported, useAccent } from "@/components/listening/labShared";
import { ACCENTS, saveAccent, pickVoices, readVoiceName, voiceQuality } from "@/lib/englishVoice";
import { EXPLORE_DEMO, assignExploreVoices, type ExploreLanguage, type ExploreMode, type ExploreLine } from "@/lib/readExplore";

import styles from "./ReadExplore.module.css";
import { PixelStoryArt } from "./PixelStoryArt";
import { contextualPace, exploreAudioPlan, resolveExploreAudio, type ExploreLocale } from "@/lib/readExploreAudio";
import audioManifest from "@/lib/readExploreAudioManifest.json";
import { parseExploreAudioManifest, exploreVoiceName } from "@/lib/readExploreAudioCatalog";
import { EXPLORE_LIBRARY, TOPICS, dailyExploreLesson, type ExploreLesson } from "@/lib/exploreLibrary";
const manifest = parseExploreAudioManifest(audioManifest);

const MODES: { id: ExploreMode; label: string }[] = [
  { id: "reading", label: "Trang sách" }, { id: "story", label: "Câu chuyện" }, { id: "dialogue", label: "Hội thoại" },
];
const touch = { minHeight: 44 };
const paper = { background: "#fcf6e8", color: "#30291f", border: "1px solid #d9c6a6", borderRadius: 8, boxShadow: "0 6px 20px #33281d20", overflowWrap: "anywhere" as const };

function TeaIllustration({ story = false }: { story?: boolean }) {
  return <svg viewBox="0 0 640 240" role="img" aria-label={story ? "Minh họa khách và chủ quán trò chuyện bên bàn trà" : "Minh họa ấm trà, chén trà và cành lá"} style={{ width: "100%", height: "auto", display: "block", borderRadius: 8 }}>
    <rect width="640" height="240" fill="#e8d9bd"/>
    <circle cx="495" cy="65" r="42" fill="#f7edcf"/>
    <path d="M0 120 Q110 24 230 120 T450 125 T640 110 V240 H0Z" fill="#a4b398"/>
    <path d="M0 170 Q170 110 310 170 T640 150 V240 H0Z" fill="#788d77"/>
    <rect y="174" width="640" height="66" fill="#ac805e"/>
    {story ? <>
      <rect x="78" y="30" width="484" height="146" rx="9" fill="#f4e7cf" opacity=".85"/>
      <path d="M78 60 H562 M320 30 V155" stroke="#b38c65" strokeWidth="5"/>
      <circle cx="190" cy="92" r="25" fill="#bb855e"/><path d="M144 175 Q148 119 190 119 Q230 119 240 175" fill="#45695a"/>
      <circle cx="445" cy="92" r="25" fill="#d4a17d"/><path d="M395 175 Q407 119 445 119 Q486 119 494 175" fill="#985d49"/>
      <ellipse cx="320" cy="177" rx="144" ry="19" fill="#6c4b37"/>
      <path d="M283 151 H310 L306 169 H287Z M332 151 H359 L355 169 H336Z" fill="#fff4dc"/>
    </> : <>
      <ellipse cx="307" cy="189" rx="167" ry="17" fill="#795840" opacity=".45"/>
      <path d="M224 131 Q200 75 259 69 H330 Q378 80 369 144 Q353 185 295 181 Q236 181 224 131Z" fill="#416858"/>
      <path d="M366 94 Q427 85 411 127 Q399 150 366 148" fill="none" stroke="#416858" strokeWidth="13"/>
      <path d="M229 107 L177 80 Q188 134 229 144" fill="#416858"/>
      <ellipse cx="294" cy="69" rx="48" ry="9" fill="#2e5146"/><circle cx="294" cy="57" r="8" fill="#2e5146"/>
      <path d="M430 147 H493 L485 180 H438Z" fill="#f9efd7"/><ellipse cx="461" cy="147" rx="31" ry="7" fill="#92734b"/>
      <path d="M458 131 Q440 115 459 100 M477 129 Q490 113 478 98" fill="none" stroke="#f9efd7" strokeWidth="3" strokeLinecap="round"/>
      <path d="M85 180 Q119 105 151 51" fill="none" stroke="#385c46" strokeWidth="4"/><path d="M111 135 Q68 116 75 92 Q113 98 111 135 M130 99 Q157 55 184 75 Q170 105 130 99" fill="#466e51"/>
    </>}
  </svg>;
}

export function ReadExplore() {
  const [selected,setSelected]=useState<ExploreLesson|null>(null);
  const [topic,setTopic]=useState<(typeof TOPICS)[number]>("Tất cả");
  const [difficulty,setDifficulty]=useState("all");
  const [view,setView]=useState<"list"|"gallery">("list");
  const [date,setDate]=useState("2026-11-29");
  useEffect(()=>{
    const update=()=>setDate(new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()));
    const timer=window.setTimeout(update,0);
    const interval=window.setInterval(update,60000);
    return ()=>{window.clearTimeout(timer);window.clearInterval(interval);};
  },[]);
  const today=dailyExploreLesson(date);
  const filtered=EXPLORE_LIBRARY.filter(item=>(topic==="Tất cả"||item.topic===topic)&&(difficulty==="all"||String(item.difficulty)===difficulty));
  function open(item:ExploreLesson|null){setSelected(item);window.scrollTo(0,0);}
  if(selected)return <ExploreReader key={selected.id} lesson={selected} onBack={()=>open(null)} onNext={()=>open(EXPLORE_LIBRARY.find(item=>item.day===selected.day+1)??null)}/>;
  return <div className={"learning-page "+styles.library}>
    <header className="section-page__header"><Link href="/learning" className="button button--ghost">← Learning</Link><p className="eyebrow">READ &amp; EXPLORE · THƯ VIỆN</p><h1>Mỗi ngày một trang sách</h1><p>Chuỗi 01 · Cách con người sống cùng nhau. Một chủ đề mỗi ngày, hai ngôn ngữ; học thêm tùy sức.</p></header>
    <section className={styles.today}><p className="eyebrow">GỢI Ý HÔM NAY · NGÀY {today.day}</p><h2>{today.icon} {today.titleVi}</h2><p>{today.setting}</p><p>{today.bridge}</p><button className="button button--primary" type="button" data-fx="book" onClick={()=>open(today)}>Mở bài hôm nay</button><small>Chuỗi {EXPLORE_LIBRARY.length} ngày; hết chuỗi giữ bài cuối để ôn. Chưa tự xuất bản bài mới mỗi ngày.</small></section>
    <section className={styles.librarySection} aria-label="Thư viện bài đọc và câu chuyện">
      <div className={styles.toolbar}><h2>Thư viện bài đọc &amp; câu chuyện</h2><div className="ll-actions">{(["list","gallery"] as const).map(item=><button type="button" className="ll-chip" key={item} aria-pressed={view===item} onClick={()=>setView(item)}>{item==="list"?"Danh sách":"Gallery"}</button>)}</div></div>
      <div className={styles.filters}><label>Chủ đề<select className="ll-select" value={topic} onChange={e=>setTopic(e.target.value as typeof topic)}>{TOPICS.map(t=><option key={t}>{t}</option>)}</select></label><label>Độ khó<select className="ll-select" value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="all">Tất cả · dễ → khó</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>Cấp {n}/5</option>)}</select></label></div>
      <p className="ll-note">{filtered.length} / {EXPLORE_LIBRARY.length} bài · English + 中文 · cấp độ tương đối, không phải chứng nhận CEFR/HSK</p>
      <div className={view==="gallery"?styles.gallery:styles.lessonList}>{filtered.map(item=><article key={item.id} className={styles.lessonCard}><div aria-hidden="true" className={styles.lessonIcon}><PixelStoryArt topic={item.topic} id={item.id}/></div><div className={styles.lessonBody}><small>Ngày {item.day} · {item.topic} · Cấp {item.difficulty}/5</small><h3>{item.titleVi}</h3><p>{item.setting}</p><small>{item.reference.title}</small><p>{item.bridge}</p><small>{item.id===EXPLORE_DEMO.id?"Kokoro · MP3":"Giọng thiết bị · chưa có Kokoro"}</small><div className="ll-actions"><button type="button" className="button button--ghost" data-fx="book" onClick={()=>open(item)}>Đọc &amp; nghe →</button></div></div></article>)}</div>
      {!filtered.length&&<p>Không có bài phù hợp. Thử đổi bộ lọc.</p>}
    </section>
  </div>;
}

function GlossedLine({line, keywords, lang, showVi}: {line: ExploreLine; keywords: ExploreLesson["tracks"]["en"]["keywords"]; lang: ExploreLanguage; showVi: boolean}) {
  const [active,setActive]=useState("");
  const [hover,setHover]=useState("");
  const [translated,setTranslated]=useState(false);
  const terms=[...keywords].filter(k=>k.term.trim()).sort((a,b)=>b.term.length-a.term.length);
  const escaped=terms.map(k=>k.term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  const parts=escaped.length?line.text.split(new RegExp("("+escaped.join("|")+")","gi")):[line.text];
  const current=terms.find(k=>k.term.toLowerCase()===(hover||active).toLowerCase());
  return <div>
    <p lang={lang==="zh"?"zh-Hans":"en"} style={{fontSize:19,lineHeight:1.85,overflowWrap:"anywhere"}}>
      {parts.map((part,i)=>{const word=terms.find(k=>k.term.toLowerCase()===part.toLowerCase());return word?<button key={i} type="button" data-fx="word" aria-expanded={active===word.term} onMouseEnter={()=>setHover(word.term)} onMouseLeave={()=>setHover("")} onFocus={()=>setHover(word.term)} onBlur={()=>setHover("")} onClick={()=>setActive(v=>v===word.term?"":word.term)} style={{display:"inline",font:"inherit",color:"inherit",background:"transparent",border:0,padding:0,textDecoration:"underline dotted",textUnderlineOffset:4,cursor:"pointer"}}>{part}</button>:<span key={i}>{part}</span>;})}
    </p>
    {current&&<div role="status" style={{border:"1px solid #a99c83",borderRadius:8,padding:10,marginBlock:8,fontSize:14}}><strong>{current.term} · {current.meaning}</strong><p>{current.explanation}</p><p>{current.example} — {current.exampleVi}</p></div>}
    <button type="button" className="ll-chip" aria-expanded={translated||showVi} onClick={()=>setTranslated(v=>!v)}>{translated?"Ẩn nghĩa":"Dịch đoạn / câu"}</button>
    {(translated||showVi)&&<p style={{fontSize:15,lineHeight:1.7}}>{line.vi}</p>}
  </div>;
}

type BranchHint = {term:string;vi:string;example:string;group:string};
type StoryBranch = "choice"|"challenge"|"own"|"partner"|"emotion";
const BRANCH_HINTS: Record<ExploreLanguage, Record<StoryBranch, string[][]>> = {
 en:{
 choice:[["weigh the options","cân nhắc các lựa chọn","He took a moment to weigh the options.","Quyết định"],["reconsider the approach","xem xét lại cách tiếp cận","She decided to reconsider the approach.","Hành động"],["make an informed decision","đưa ra quyết định có căn cứ","He wanted to make an informed decision.","Quyết định"],["in the long run","về lâu dài","It might help them in the long run.","Từ nối"]],
 challenge:[["face a setback","đối mặt với trở ngại","They had to face a setback.","Hành động"],["identify the root cause","xác định nguyên nhân gốc rễ","She tried to identify the root cause.","Giải quyết"],["remain calm","giữ bình tĩnh","He tried to remain calm.","Cảm xúc"],["as a result","kết quả là","As a result, they changed their plan.","Từ nối"]],
 own:[["seize an opportunity","nắm bắt cơ hội","She decided to seize an opportunity.","Hành động"],["an unexpected encounter","cuộc gặp bất ngờ","An unexpected encounter changed his plans.","Diễn biến"],["make steady progress","tiến bộ đều đặn","They began to make steady progress.","Hành động"],["meanwhile","trong lúc đó","Meanwhile, her friend waited outside.","Từ nối"]],
 partner:[["build mutual trust","xây dựng lòng tin lẫn nhau","They needed to build mutual trust.","Quan hệ"],["reach an agreement","đạt được thỏa thuận","They finally managed to reach an agreement.","Hành động"],["share a common goal","chia sẻ mục tiêu chung","They realised they could share a common goal.","Quan hệ"],["complement each other's skills","bổ sung kỹ năng cho nhau","They could complement each other's skills.","Hợp tác"]],
 emotion:[["feel overwhelmed","cảm thấy quá tải","She began to feel overwhelmed.","Cảm xúc"],["regain confidence","lấy lại tự tin","He slowly began to regain confidence.","Phát triển"],["express gratitude","bày tỏ lòng biết ơn","She wanted to express gratitude.","Quan hệ"],["come to terms with","chấp nhận một thực tế khó khăn","He had to come to terms with the change.","Suy ngẫm"]]
 },
 zh:{
 choice:[["做决定","đưa ra quyết định","他需要做决定。","Quyết định"],["考虑一下","cân nhắc một chút","我想考虑一下。","Hành động"],["改变计划","thay đổi kế hoạch","她决定改变计划。","Hành động"],["以后","sau này","以后我们再谈。","Thời gian"]],
 challenge:[["遇到困难","gặp khó khăn","他们遇到困难了。","Diễn biến"],["解决问题","giải quyết vấn đề","我们一起解决问题。","Hành động"],["别着急","đừng vội","别着急，慢慢来。","Cảm xúc"],["所以","vì vậy","下雨了，所以我们回家。","Từ nối"]],
 own:[["新的机会","cơ hội mới","她找到了新的机会。","Diễn biến"],["没想到","không ngờ","没想到他也来了。","Diễn biến"],["慢慢进步","tiến bộ dần","他在慢慢进步。","Phát triển"],["同时","đồng thời","同时，她也在学习。","Từ nối"]],
 partner:[["互相信任","tin tưởng lẫn nhau","我们应该互相信任。","Quan hệ"],["一起合作","cùng hợp tác","他们决定一起合作。","Hành động"],["共同的目标","mục tiêu chung","我们有共同的目标。","Quan hệ"],["互相帮助","giúp đỡ lẫn nhau","朋友应该互相帮助。","Hợp tác"]],
 emotion:[["有点担心","hơi lo lắng","她有点担心。","Cảm xúc"],["有信心","có tự tin","他现在有信心了。","Cảm xúc"],["表示感谢","bày tỏ lòng biết ơn","她向朋友表示感谢。","Quan hệ"],["接受现实","chấp nhận thực tế","他需要接受现实。","Suy ngẫm"]]
 }
};
const TOPIC_HINTS: Record<ExploreLanguage, Record<string,string[][]>> = {
 en:{
 "Đời sống":[["make someone feel welcome","khiến ai cảm thấy được chào đón","She tried to make the visitor feel welcome.","Chủ đề"],["offer a helping hand","giúp đỡ","He decided to offer a helping hand.","Chủ đề"]],
 "Du lịch":[["change the itinerary","đổi lịch trình","They had to change the itinerary.","Chủ đề"],["ask a local for advice","hỏi lời khuyên người địa phương","She decided to ask a local for advice.","Chủ đề"]],
 "Văn học":[["return the favour","trả ơn","He hoped to return the favour one day.","Chủ đề"],["underestimate someone","đánh giá thấp ai","They should not underestimate someone.","Chủ đề"]],
 "Công nghệ":[["reproduce the issue","tái hiện lỗi","They tried to reproduce the issue.","Chủ đề"],["verify the solution","kiểm chứng giải pháp","She wanted to verify the solution.","Chủ đề"]],
 "Pháp lý & xã hội":[["listen to both sides","lắng nghe cả hai phía","She decided to listen to both sides.","Chủ đề"],["examine the evidence","xem xét bằng chứng","They agreed to examine the evidence.","Chủ đề"]],
 "Triết học":[["consider another perspective","xem xét góc nhìn khác","He tried to consider another perspective.","Chủ đề"],["put reflection into practice","đưa suy ngẫm vào thực hành","She wanted to put reflection into practice.","Chủ đề"]]
 },
 zh:{
 "Đời sống":[["招待客人","tiếp đãi khách","她喜欢招待客人。","Chủ đề"],["帮助别人","giúp người khác","他想帮助别人。","Chủ đề"]],
 "Du lịch":[["改变路线","đổi tuyến đường","他们决定改变路线。","Chủ đề"],["问路","hỏi đường","她去问路了。","Chủ đề"]],
 "Văn học":[["自己的长处","sở trường của mình","每个人都有自己的长处。","Chủ đề"],["帮助朋友","giúp bạn bè","他想帮助朋友。","Chủ đề"]],
 "Công nghệ":[["检查代码","kiểm tra code","我们一起检查代码。","Chủ đề"],["找到原因","tìm ra nguyên nhân","她找到了原因。","Chủ đề"]],
 "Pháp lý & xã hội":[["了解事实","tìm hiểu sự thật","我们先了解事实。","Chủ đề"],["听不同的意见","nghe ý kiến khác nhau","他愿意听不同的意见。","Chủ đề"]],
 "Triết học":[["尊重别人","tôn trọng người khác","我们应该尊重别人。","Chủ đề"],["换个角度","đổi góc nhìn","我们可以换个角度想。","Chủ đề"]]
 }
};
function branchHints(lang:ExploreLanguage,topic:string,direction:string):BranchHint[]{
 const branch=Object.prototype.hasOwnProperty.call(BRANCH_HINTS[lang],direction)?direction as StoryBranch:"choice";
 return [...BRANCH_HINTS[lang][branch],...(TOPIC_HINTS[lang][topic]??[])].map(([term,vi,example,group])=>({term,vi,example,group}));
}

type PracticeLevel = "basic"|"standard"|"stretch";
type DraftRule = {pattern:RegExp; message:string};
const DRAFT_RULES: Record<ExploreLanguage,DraftRule[]> = {
 en:[
 {pattern:/\bdiscuss about\b/i,message:"discuss + chủ đề (không thêm about): discuss the plan."},
 {pattern:/\b(?:make|made|making) a progress\b/i,message:"progress thường không đếm được; dùng make progress, không dùng a progress."},
 {pattern:/\bdepend of\b/i,message:"Cụm thông dụng: depend on, không phải depend of."},
 {pattern:/\bdespite of\b/i,message:"Dùng despite + danh từ/V-ing hoặc in spite of."},
 {pattern:/\b(?:decided|decide|decides) to \w+ing\b/i,message:"Sau decide to thường dùng động từ nguyên mẫu; kiểm tra lại dạng động từ."},
 {pattern:/\b(?:very|so) overwhelmed\b/i,message:"overwhelmed diễn tả cảm xúc mạnh; kiểm tra xem mức độ này có đúng tình huống không."},
 {pattern:/\b(?:reach|reached) (?:to )?an agreement\b/i,message:"reach an agreement phù hợp khi các bên đã thống nhất; nếu chỉ đang thương lượng, dùng discuss the terms."}
 ],
 zh:[
 {pattern:/很非常|非常很/u,message:"Thường chỉ cần một từ chỉ mức độ: 很 hoặc 非常."},
 {pattern:/虽然.{0,20}所以/u,message:"Kiểm tra quan hệ ý: 虽然…但是… (tương phản), 因为…所以… (nguyên nhân)."},
 {pattern:/决定了要了/u,message:"Kiểm tra vị trí 了 trong cấu trúc 决定要做某事."}
 ]
};
const DRAFT_CUES: Record<ExploreLanguage,Record<StoryBranch,RegExp>>={
 en:{choice:/\b(decid\w*|choice|option|plan|choose|thought|wonder\w*)\b/i,challenge:/\b(fail\w*|problem|mistake|difficult\w*|risk|lost|broken|error)\b/i,partner:/\b(friend|partner|team|together|agree\w*|help\w*|trust|meet|met)\b/i,emotion:/\b(felt|feel\w*|worr\w*|sad|happy|afraid|hope\w*|confidence|angry)\b/i,own:/\b(suddenly|unexpected\w*|opportunity|chance|meanwhile|discover\w*)\b/i},
 zh:{choice:/决定|选择|考虑|计划|想办法/u,challenge:/困难|问题|失败|错误|危险/u,partner:/朋友|伙伴|一起|合作|帮助|信任/u,emotion:/担心|害怕|开心|难过|觉得|希望/u,own:/突然|没想到|机会|发现/u}
};
const BASIC_HINTS:Record<ExploreLanguage,Record<StoryBranch,string[][]>>={
 en:{choice:[["make a choice","đưa ra lựa chọn","She had to make a choice.","Quyết định"],["think about","suy nghĩ về","He needed to think about the idea.","Hành động"]],challenge:[["solve a problem","giải quyết vấn đề","They tried to solve a problem.","Hành động"],["try again","thử lại","He decided to try again.","Hành động"]],partner:[["work together","làm việc cùng nhau","They wanted to work together.","Hợp tác"],["ask for help","nhờ giúp đỡ","She decided to ask for help.","Quan hệ"]],emotion:[["feel worried","cảm thấy lo lắng","He began to feel worried.","Cảm xúc"],["feel better","cảm thấy khá hơn","She began to feel better.","Cảm xúc"]],own:[["find a way","tìm ra cách","He tried to find a way.","Hành động"],["a new idea","ý tưởng mới","She had a new idea.","Diễn biến"]]},
 zh:{choice:[["想一想","suy nghĩ một chút","他想一想。","Quyết định"],["选一个","chọn một cái","你可以选一个。","Quyết định"]],challenge:[["再试一次","thử lại lần nữa","我们再试一次。","Hành động"],["有问题","có vấn đề","这里有问题。","Diễn biến"]],partner:[["一起做","cùng làm","我们一起做吧。","Hợp tác"],["请人帮忙","nhờ người giúp","他去请人帮忙。","Quan hệ"]],emotion:[["很开心","rất vui","她很开心。","Cảm xúc"],["不太好","không tốt lắm","他今天不太好。","Cảm xúc"]],own:[["后来","sau đó","后来他回家了。","Thời gian"],["新朋友","bạn mới","她有一个新朋友。","Quan hệ"]]}
};
const STRETCH_HINTS:Record<ExploreLanguage,Record<StoryBranch,string[][]>>={
 en:{choice:[["weigh the pros and cons","cân nhắc ưu nhược điểm","She needed to weigh the pros and cons before deciding.","Quyết định"]],challenge:[["address the underlying issue","xử lý vấn đề căn bản","They needed to address the underlying issue.","Giải quyết"]],partner:[["establish common ground","tìm điểm chung","They tried to establish common ground.","Hợp tác"]],emotion:[["struggle to come to terms with","chật vật chấp nhận","He struggled to come to terms with the loss.","Cảm xúc"]],own:[["take an unexpected turn","rẽ sang hướng bất ngờ","The conversation began to take an unexpected turn.","Diễn biến"]]},
 zh:{choice:[["权衡利弊","cân nhắc lợi hại","他需要权衡利弊。","Quyết định"]],challenge:[["吸取教训","rút ra bài học","我们应该从失败中吸取教训。","Giải quyết"]],partner:[["达成共识","đạt đồng thuận","双方终于达成共识。","Hợp tác"]],emotion:[["百感交集","nhiều cảm xúc đan xen","她此刻百感交集。","Cảm xúc"]],own:[["出乎意料","ngoài dự đoán","结果出乎意料。","Diễn biến"]]}
};
function hasDraftTerm(text:string,term:string,lang:ExploreLanguage):boolean{
 if(lang==="zh")return text.includes(term);
 const normalize=(v:string)=>v.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9'\s-]/g," ").replace(/\s+/g," ").trim();
 return (" "+normalize(text)+" ").includes(" "+normalize(term)+" ");
}
function getDraftBranch(lang:ExploreLanguage,draft:string,fallback:string):StoryBranch{
 const last=draft.slice(-650);
 const keys=Object.keys(DRAFT_CUES[lang]) as StoryBranch[];
 const ranked=keys.map(key=>({key,count:(last.match(new RegExp(DRAFT_CUES[lang][key].source,DRAFT_CUES[lang][key].flags+"g"))??[]).length})).sort((a,b)=>b.count-a.count);
 return ranked[0]?.count>0&&ranked[0].count>(ranked[1]?.count??0)?ranked[0].key:keys.includes(fallback as StoryBranch)?fallback as StoryBranch:"choice";
}
const BRANCH_LABELS:Record<StoryBranch,string>={choice:"Lựa chọn",challenge:"Thử thách",partner:"Hợp tác",emotion:"Cảm xúc",own:"Diễn biến mới"};
function draftHints(lang:ExploreLanguage,topic:string,branch:StoryBranch,level:PracticeLevel,draft:string):BranchHint[]{
 const rows=(level==="basic"?BASIC_HINTS[lang][branch]:level==="stretch"?STRETCH_HINTS[lang][branch]:[]).map(([term,vi,example,group])=>({term,vi,example,group}));
 const base=branchHints(lang,topic,branch);
 const pool=level==="basic"?[...rows,...base.slice(0,1)]:[...rows,...base];
 return [...new Map(pool.map(h=>[h.term,h])).values()].sort((a,b)=>Number(hasDraftTerm(draft,a.term,lang))-Number(hasDraftTerm(draft,b.term,lang))).slice(0,level==="basic"?3:6);
}

type ReviewCard = {term:string;vi:string;example:string;group:string;stage:number;due:number;misses:number;hits:number;uses:string[]};
const REVIEW_DAYS=[1,3,7,14];
function loadReviewCards(lang:ExploreLanguage):Record<string,ReviewCard>{
 try{
  const raw:unknown=JSON.parse(localStorage.getItem("explore-review-v1:"+lang)||"{}");
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
  const cards:Record<string,ReviewCard>={};
  for(const [key,value] of Object.entries(raw)){
   if(!value||typeof value!=="object")continue;
   const v=value as Partial<ReviewCard>;
   if(typeof v.term!=="string"||v.term!==key||typeof v.vi!=="string"||typeof v.example!=="string"||typeof v.group!=="string"||typeof v.stage!=="number"||typeof v.due!=="number"||typeof v.hits!=="number"||typeof v.misses!=="number"||![v.stage,v.due,v.hits,v.misses].every(Number.isFinite)||!Array.isArray(v.uses))continue;
   cards[key]={term:v.term,vi:v.vi,example:v.example,group:v.group,stage:Math.max(0,Math.min(3,Math.floor(v.stage))),due:v.due,hits:v.hits,misses:v.misses,uses:v.uses.filter((x):x is string=>typeof x==="string").slice(-60)};
  }
  return cards;
 }catch{return {};}
}
function allKnownHints(lang:ExploreLanguage):BranchHint[]{
 const source=[...Object.values(BRANCH_HINTS[lang]),...Object.values(BASIC_HINTS[lang]),...Object.values(STRETCH_HINTS[lang]),...Object.values(TOPIC_HINTS[lang])];
 return source.flat().map(([term,vi,example,group])=>({term,vi,example,group}));
}

function StoryWorkshop({lesson,lang}: {lesson:ExploreLesson;lang:ExploreLanguage}) {
  const track=lesson.tracks[lang];
  const storageKey="explore-draft-v1:"+lesson.id+":"+lang;
  const [draft,setDraft]=useState("");
  const [direction,setDirection]=useState("choice");
  const [ready,setReady]=useState(false);
  const [copied,setCopied]=useState("");
  const [practiceLevel,setPracticeLevel]=useState<PracticeLevel>(lang==="en"?"standard":"basic");
  const [followDraft,setFollowDraft]=useState(true);
  const [practiceWords,setPracticeWords]=useState<Record<string,number>>({});
  const [reviewCards,setReviewCards]=useState<Record<string,ReviewCard>>({});
  const [reviewTerm,setReviewTerm]=useState("");
  const [revealed,setRevealed]=useState(false);
  const [now,setNow]=useState(0);
  useEffect(()=>{const timer=window.setTimeout(()=>{try{const saved=JSON.parse(localStorage.getItem(storageKey)||"{}");if(typeof saved.draft==="string")setDraft(saved.draft);if(["basic","standard","stretch"].includes(saved.level))setPracticeLevel(saved.level);if(typeof saved.followDraft==="boolean")setFollowDraft(saved.followDraft);try{const weak=JSON.parse(localStorage.getItem("explore-practice-v1:"+lang)||"{}");if(weak&&typeof weak==="object"&&!Array.isArray(weak))setPracticeWords(Object.fromEntries(Object.entries(weak).filter((entry): entry is [string,number]=>typeof entry[1]==="number"&&Number.isFinite(entry[1])&&entry[1]>0)));}catch{/* optional */}if(["choice","challenge","own","partner","emotion"].includes(saved.direction))setDirection(saved.direction);}catch{/* optional */}setReviewCards(loadReviewCards(lang));setNow(Date.now());setReady(true);},0);const clock=window.setInterval(()=>setNow(Date.now()),60000);return()=>{window.clearTimeout(timer);window.clearInterval(clock);};},[storageKey,lang]);
  useEffect(()=>{if(ready)try{localStorage.setItem(storageKey,JSON.stringify({draft,direction,level:practiceLevel,followDraft}));}catch{/* optional */}},[draft,direction,practiceLevel,followDraft,ready,storageKey]);
  useEffect(()=>{if(ready)try{localStorage.setItem("explore-practice-v1:"+lang,JSON.stringify(practiceWords));}catch{/* optional */}},[practiceWords,ready,lang]);
  useEffect(()=>{if(ready)try{localStorage.setItem("explore-review-v1:"+lang,JSON.stringify(reviewCards));}catch{/* optional */}},[reviewCards,ready,lang]);
  const en=lang==="en";
  const starters=en?(direction==="challenge"?["However, something unexpected happened...","Despite the difficulties, ..."]:direction==="own"?["Meanwhile, ...","What nobody expected was..."]:["After thinking for a moment, ...","Instead of giving up, ..."]):(direction==="challenge"?["可是，...","虽然...，但是..."]:direction==="own"?["突然，...","没想到..."]:["后来，...","他决定..."]);
  const inferred=getDraftBranch(lang,draft,direction);
  const effectiveBranch=followDraft?inferred:getDraftBranch(lang,"",direction);
  const currentHints=draftHints(lang,lesson.topic,effectiveBranch,practiceLevel,draft);
  const known=[...allKnownHints(lang),...track.keywords.map(k=>({term:k.term,vi:k.meaning,example:k.example,group:"Trong bài"}))];
  const due=Object.values(reviewCards).filter(card=>card.due<=now).sort((a,b)=>b.misses-a.misses||a.due-b.due);
  const relevantTerms=new Set(currentHints.map(h=>h.term));
  const recycled=due.filter(card=>relevantTerms.has(card.term)&&!hasDraftTerm(draft,card.term,lang)).slice(0,2);
  const hints=[...new Map([...recycled,...currentHints].map(h=>[h.term,h])).values()].slice(0,practiceLevel==="basic"?3:6);
  const activeReview=due.find(card=>card.term===reviewTerm)??due[0];
  const rules=DRAFT_RULES[lang].filter(r=>r.pattern.test(draft)).slice(0,4);
  const practiceList=Object.entries(practiceWords).sort((a,b)=>b[1]-a[1]).slice(0,8);
  function markPractice(term:string){
    const time=now;
    setPracticeWords(old=>({...old,[term]:(old[term]??0)+1}));
    const hint=known.find(h=>h.term===term);
    if(hint)setReviewCards(old=>({...old,[term]:old[term]??{...hint,stage:0,due:time,misses:0,hits:0,uses:[]}}));
    setNow(time);
  }
  function gradeReview(card:ReviewCard,remembered:boolean){
    const time=now;
    setReviewCards(old=>{const current=old[card.term];if(!current)return old;const stage=remembered?Math.min(3,current.stage+1):0;return {...old,[card.term]:{...current,stage,due:time+(remembered?REVIEW_DAYS[current.stage]*86400000:600000),hits:current.hits+(remembered?1:0),misses:current.misses+(remembered?0:1)}};});
    setRevealed(false);setReviewTerm("");setNow(time);
  }
  function recordUsage(){
    setReviewCards(old=>Object.fromEntries(Object.entries(old).map(([term,card])=>[term,hasDraftTerm(draft,term,lang)&&!card.uses.includes(lesson.id)?{...card,uses:[...card.uses,lesson.id].slice(-60)}:card])));
  }
  function importLegacyTerms(){
    const time=now;
    const oldTerms=Object.keys(practiceWords);
    setReviewCards(old=>{const next={...old};for(const term of oldTerms){const hint=known.find(h=>h.term===term);if(hint&&!next[term])next[term]={...hint,stage:0,due:time,misses:0,hits:0,uses:[]};}return next;});setNow(time);
  }
  const branchStarters=effectiveBranch==="partner"?(en?["They decided to work together because...","If they could build mutual trust, ..."]:["他们决定一起...","如果我们一起合作，..."]):effectiveBranch==="emotion"?(en?["For the first time, she felt...","Although he was worried, ..."]:["她觉得...","虽然他很担心，但是..."]):effectiveBranch==="challenge"?(en?["However, something unexpected happened...","Despite the difficulties, ..."]:["可是，...","虽然...，但是..."]):effectiveBranch==="own"?(en?["Meanwhile, ...","What nobody expected was..."]:["突然，...","没想到..."]):effectiveBranch==="choice"?(en?["After thinking for a moment, ...","Instead of giving up, ..."]:["后来，...","他决定..."]):starters;
  const [hintMode,setHintMode]=useState("context");
  const count=en?(draft.trim()?draft.trim().split(/\s+/).length:0):Array.from(draft).filter(ch=>/\p{Script=Han}/u.test(ch)).length;
  const found=[...new Set([...track.keywords.map(k=>k.term),...hints.map(k=>k.term)])].filter(term=>hasDraftTerm(draft,term,lang));
  return <section className="ll-guide" aria-label="Viết tiếp câu chuyện">
    <p className="eyebrow">LIVING STORIES · CREATIVE WRITING</p><h2>Viết tiếp câu chuyện</h2>
    <p>{en?"Imagine what happens next. Continue the fictional story in your own words.":"想一想接下来会发生什么，用自己的话继续写故事。"}</p><p className="ll-note">Tình huống hư cấu để luyện viết; không thay đổi sự thật trong bài kiến thức.</p>
    <blockquote>{track.story.map(l=>l.text).join(" ")}<p><strong>{en?"The next day, something unexpected happened...":"第二天，发生了一件意想不到的事..."}</strong></p></blockquote>
    <label>Hướng phát triển<select className="ll-select" value={direction} onChange={e=>setDirection(e.target.value)}><option value="choice">Nhân vật đưa ra lựa chọn</option><option value="challenge">Một thử thách bất ngờ</option><option value="partner">Hợp tác / gặp nhân vật mới</option><option value="emotion">Cảm xúc và nội tâm</option><option value="own">Tự sáng tạo</option></select></label>
    <section style={{border:"1px solid #64748b",borderRadius:12,padding:12,marginBlock:12}} aria-label="Trợ lý từ vựng">
      <h3>Contextual Vocabulary Assistant</h3><p className="ll-note">Gợi ý theo tín hiệu từ khóa trong đoạn đang viết, chủ đề và trình độ đã chọn. Không gọi AI và không suy luận chắc chắn ý định.</p><label style={{display:"block"}}>Trình độ hỗ trợ<select className="ll-select" value={practiceLevel} onChange={e=>setPracticeLevel(e.target.value as PracticeLevel)}><option value="basic">{en?"A1–A2 · dễ":"Sơ cấp · dễ"}</option><option value="standard">{en?"B1–B2 · tiêu chuẩn":"Trung cấp · tiêu chuẩn"}</option><option value="stretch">{en?"B2+ · thử thách":"Nâng cao · thử thách"}</option></select></label><label style={{display:"block",marginBlock:8}}><input type="checkbox" checked={followDraft} onChange={e=>setFollowDraft(e.target.checked)}/> Theo nội dung đang viết</label><p className="ll-note">Hướng gợi ý: {BRANCH_LABELS[effectiveBranch]}{followDraft&&draft.trim()?" · nhận diện từ khóa":""}. Có thể tắt tự động để giữ nhánh đã chọn.</p>
      <label>Mức hỗ trợ<select className="ll-select" value={hintMode} onChange={e=>setHintMode(e.target.value)}><option value="context">Gợi ý theo nhánh và chủ đề</option><option value="review">Ôn từ trong bài</option><option value="off">Tự viết không gợi ý</option></select></label>
      {hintMode==="context"&&<div>{hints.map(h=><details key={h.term} style={{paddingBlock:8,borderBottom:"1px solid #64748b55"}}><summary><strong>{h.term}</strong> — {h.vi} <small>· {h.group}{recycled.some(card=>card.term===h.term)?" · Đến hạn ôn":""}{hasDraftTerm(draft,h.term,lang)?" · Đã gặp trong bản viết":""}</small></summary><p>{h.example}</p><button type="button" className="ll-chip" onClick={()=>{setDraft(v=>(v+(v?" ":"")+h.term).slice(0,12000));setCopied("");}}>Thêm cụm vào cuối bản nháp +</button> <button type="button" className="ll-chip" data-fx="review" onClick={()=>markPractice(h.term)}>Cần luyện thêm{practiceWords[h.term]?" · "+practiceWords[h.term]:""}</button></details>)}</div>}
      {hintMode==="review"&&<div>{track.keywords.slice(0,8).map(k=><details key={k.term}><summary><strong>{k.term}</strong> — {k.meaning}</summary><p>{k.explanation}</p><p>{k.example}</p><button type="button" className="ll-chip" data-fx="review" onClick={()=>markPractice(k.term)}>Cần luyện thêm</button></details>)}</div>}
    </section>
    {hintMode!=="off"&&<details><summary>Cấu trúc và câu mở đầu</summary>{track.phrases.slice(0,3).map(p=><p key={p.term}><strong>{p.term}</strong> — {p.explanation}</p>)}{branchStarters.map(s=><button type="button" key={s} className="ll-chip" onClick={()=>{setDraft(v=>(v+(v?"\n":"")+s).slice(0,12000));setCopied("");}}>{s} +</button>)}</details>}
    <label style={{display:"block",marginBlock:12}}>Bản viết của bạn<textarea className="ll-select" style={{display:"block",width:"100%",minHeight:180,resize:"vertical"}} value={draft} maxLength={12000} onChange={e=>{setDraft(e.target.value);setCopied("");}} placeholder={hintMode==="off"?"":branchStarters[0]}/></label>
    {hintMode!=="off"&&<section style={{border:"1px solid #64748b55",borderRadius:12,padding:12,marginBlock:12}} aria-label="Phân tích bản viết">
      <h3>Phân tích từ vựng &amp; ngữ cảnh</h3>
      {draft.trim()?<><p className="ll-note">Đã thấy {found.length} cụm mục tiêu theo mặt chữ; không đồng nghĩa với đã dùng đúng. Các cụm chưa xuất hiện không phải bằng chứng người học yếu.</p>{rules.length?<ul>{rules.map(rule=><li key={rule.message}>{rule.message}</li>)}</ul>:<p>Chưa phát hiện mẫu cần kiểm tra trong bộ quy tắc hiện có; không phải xác nhận bài viết đúng.</p>}</>:<p>Viết một vài câu để nhận gợi ý và kiểm tra mẫu sử dụng.</p>}
      <h4>Ôn từ 1–3–7–14 ngày</h4>
      <p className="ll-note">{Object.keys(reviewCards).length} cụm trong sổ ôn · {due.length} đến hạn. Tự nhớ nghĩa trước khi mở đáp án; đây là tự đánh giá, không phải chấm tự động.</p>
      {practiceList.some(([term])=>!reviewCards[term])&&<button type="button" className="ll-chip" onClick={importLegacyTerms}>Thêm từ đã đánh dấu trước đây vào sổ ôn</button>}
      {activeReview&&<div key={activeReview.term} style={{border:"1px solid #64748b55",padding:12,borderRadius:10}}>
        <strong>{activeReview.term}</strong><p className="ll-note">Tự nhớ nghĩa tiếng Việt.</p>
        {!revealed?<button type="button" className="ll-chip" onClick={()=>{setReviewTerm(activeReview.term);setRevealed(true);}}>Mở đáp án</button>:<><p>{activeReview.vi}</p><p>{activeReview.example}</p><div className="ll-actions"><button type="button" className="ll-chip" data-fx="retry" onClick={()=>gradeReview(activeReview,false)}>Chưa nhớ · ôn lại sau 10 phút</button><button type="button" className="ll-chip" data-fx="review" onClick={()=>gradeReview(activeReview,true)}>Nhớ đúng · ôn sau {REVIEW_DAYS[activeReview.stage]} ngày</button></div></>}
      </div>}
      {!activeReview&&<p>Chưa có từ đến hạn. Đánh dấu từ trong gợi ý để thêm vào sổ ôn.</p>}
      <button type="button" className="ll-chip" disabled={!draft.trim()} onClick={recordUsage}>Ghi nhận cụm xuất hiện trong bản viết</button>
      <details><summary>Lịch sử luyện tập</summary>{Object.values(reviewCards).slice(0,60).map(card=><p key={card.term}><strong>{card.term}</strong> · nhớ {card.hits} · quên {card.misses} · xuất hiện trong {card.uses.length} bài · ôn {new Date(card.due).toLocaleDateString("vi-VN")}</p>)}<p className="ll-note">Số bài chỉ phản ánh cụm xuất hiện theo mặt chữ, không chứng minh sử dụng đúng.</p></details>
      <h4>Cụm cần luyện thêm</h4><p className="ll-note">Danh sách cá nhân theo số lần bạn đánh dấu, lưu trên thiết bị và dùng lại giữa các bài cùng ngôn ngữ.</p>
      {practiceList.length?practiceList.map(([term,n])=><div key={term} className="ll-actions"><span>{term} · {n} lần đánh dấu</span><button type="button" className="ll-chip" onClick={()=>setPracticeWords(old=>{const next={...old};delete next[term];return next;})}>Bỏ đánh dấu</button></div>):<p>Chưa có cụm được đánh dấu.</p>}
    </section>}
    <p className="ll-note">{count} {en?"từ · mục tiêu 100–200":"chữ Hán · mục tiêu 30–60"} · {found.length} cụm được nhận diện theo mặt chữ, chưa xác minh dùng đúng.</p>
    <p className="ll-note">{ready?"Bản nháp lưu trên thiết bị nếu trình duyệt cho phép.":"Đang tải bản nháp."}</p>
    <button type="button" className="button button--ghost" disabled={!draft.trim()} onClick={async()=>{try{await navigator.clipboard.writeText("Nhận xét bài viết tiếp truyện, chỉ ra lỗi và gợi ý tự sửa, không viết hộ. Bối cảnh: "+track.story.map(l=>l.text).join(" ")+"\nBài viết: "+draft);setCopied("Đã sao chép");}catch{setCopied("Không sao chép được. Hãy chọn và sao chép bản viết thủ công.");}}}>Sao chép bài và yêu cầu nhận xét AI</button>
    <p role="status">{copied}</p><p className="ll-note">Dán nội dung vào trợ lý AI để nhận phản hồi. Chưa chấm tự động trong ứng dụng.</p>
  </section>;
}

function ExploreReader({lesson,onBack,onNext}:{lesson:ExploreLesson;onBack:()=>void;onNext:()=>void}) {
  const [lang, setLang] = useState<ExploreLanguage>("en");
  const [mode, setMode] = useState<ExploreMode>("reading");
  const [showVi, setShowVi] = useState(false);
  const [showPinyin, setShowPinyin] = useState(true);
  const [hideText, setHideText] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [status, setStatus] = useState("");
  const [model, setModel] = useState(false);
  const playbackId = useRef(0);
  const supported = useSpeechSupported();
  const accent = useAccent();
  const locale: ExploreLocale = lang === "zh" ? "zh-CN" : accent;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const plan = exploreAudioPlan(locale, mode);
  const assetFor = (index?: number) => lesson.id === EXPLORE_DEMO.id ? resolveExploreAudio(exploreAudioPlan(locale, mode, index), manifest) : undefined;
  const [voiceChoices, setVoiceChoices] = useState<Record<string, string>>({});
  const [deviceVoices, setDeviceVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicePrefsLoaded, setVoicePrefsLoaded] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { const stored: unknown = JSON.parse(localStorage.getItem("explore-voices-v1") || "{}");
        if (stored && typeof stored === "object" && !Array.isArray(stored)) setVoiceChoices(Object.fromEntries(Object.entries(stored).filter(([, value]) => typeof value === "string")));
      } catch { /* storage optional */ }
      setVoicePrefsLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const refresh = () => setDeviceVoices(synth.getVoices());
    const timer = window.setTimeout(refresh, 0);
    synth.addEventListener("voiceschanged", refresh);
    return () => { window.clearTimeout(timer); synth.removeEventListener("voiceschanged", refresh); };
  }, [supported]);
  useEffect(() => {
    if (voicePrefsLoaded) try { localStorage.setItem("explore-voices-v1", JSON.stringify(voiceChoices)); } catch { /* storage optional */ }
  }, [voiceChoices, voicePrefsLoaded]);
  const voiceKey = (speaker: string) => JSON.stringify([lesson.id, locale, mode, speaker]);
  const availableVoices = (all: SpeechSynthesisVoice[]) => {
    const normalize = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace(/_/g, "-");
    const list = lang === "en"
      ? pickVoices(all, accent, readVoiceName(accent)).filter(v => normalize(v) === accent.toLowerCase())
      : all.filter(v => /^(zh-cn|zh-hans|cmn)(-|$)/.test(normalize(v)) && voiceQuality(v) >= 0).sort((a,b) => voiceQuality(a)-voiceQuality(b));
    return [...new Map(list.map(v => [v.voiceURI, v])).values()];
  };
  const candidates = availableVoices(deviceVoices);
  const activeSpeakers = mode === "dialogue" ? lesson.tracks[lang].characters.map(p => p.name) : ["narrator"];
  const custom = activeSpeakers.some(s => candidates.some(v => v.voiceURI === voiceChoices[voiceKey(s)]));
  const prepared = custom ? undefined : assetFor();
  const track = lesson.tracks[lang];
  const lines: ExploreLine[] = track[mode];
  const [paged,setPaged]=useState(false);
  const [position,setPosition]=useState(0);
  const positionKey="explore-position-v1:"+lesson.id+":"+lang+":"+mode;
  useEffect(()=>{const timer=window.setTimeout(()=>{try{const saved=JSON.parse(localStorage.getItem(positionKey)||"{}");setPosition(Number.isInteger(saved.position)?Math.max(0,Math.min(lines.length-1,saved.position)):0);setPaged(saved.paged===true);}catch{setPosition(0);setPaged(false);}},0);return()=>window.clearTimeout(timer);},[positionKey,lines.length]);
  function movePosition(index:number,byPage:boolean){setPosition(index);setPaged(byPage);try{localStorage.setItem(positionKey,JSON.stringify({position:index,paged:byPage}));}catch{/* optional */}}
  const visibleLines=lines.map((line,i)=>({line,i})).filter(item=>!paged||item.i===Math.min(position,lines.length-1));

  useEffect(() => () => { playbackId.current += 1; stopSpeech(); audioRef.current?.pause(); }, []);
  function stop() { playbackId.current += 1; stopSpeech(); audioRef.current?.pause(); audioRef.current = null; setStatus(""); }
  function play(selection: ExploreLine[] = lines, lineIndex?: number, deviceOnly = false) {
    stop();
    const current = playbackId.current;
    const asset = deviceOnly || custom ? undefined : assetFor(lineIndex);
    if (asset) {
      const audio = new Audio(asset.file);
      audioRef.current = audio;
      // Neural assets already encode context-specific pace; the learner's speed is relative to normal.
      audio.playbackRate = rate / 0.9;
      setStatus("Đang nghe MP3 Kokoro · " + locale + " · " + [...new Set(exploreAudioPlan(locale, mode, lineIndex).segments.map(segment => exploreVoiceName(segment.voice)))].join(" / "));
      const failed = () => {
        if (current === playbackId.current) setStatus("Không tải được MP3. Thử nút Nghe bằng giọng thiết bị.");
      };
      audio.onended = () => { if (current === playbackId.current) setStatus("Đã phát xong · Kokoro"); };
      audio.onerror = failed;
      void audio.play().catch(failed);
      return;
    }
    if (!supported) { setStatus("Trình duyệt không hỗ trợ đọc văn bản."); return; }
    const synth = window.speechSynthesis;
    const voices = availableVoices(synth.getVoices());
    if (!voices.length) {
      setStatus("Chưa có giọng phù hợp. Hãy thêm giọng trong cài đặt thiết bị, tải lại hoặc thử lại khi giọng đã nạp.");
      return;
    }
    const automaticNarrator = mode === "story" ? (voices.find(v => v.voiceURI !== voices[0].voiceURI && voiceQuality(v) <= voiceQuality(voices[0])) ?? voices[0]) : voices[0];
    const narrator = voices.find(v => v.voiceURI === voiceChoices[voiceKey("narrator")]) ?? automaticNarrator;
    const cast = mode === "dialogue" ? track.characters : [];
    const assignments = assignExploreVoices(cast, voices);
    for (const person of cast) { const chosen = voices.find(v => v.voiceURI === voiceChoices[voiceKey(person.name)]); if (chosen) assignments.set(person.name, chosen); }
    const distinctCount = new Set([...assignments.values()].map(voice => voice.voiceURI || voice.name)).size;
    const castNote = cast.length ? (distinctCount < cast.length ? "Các nhân vật đang dùng chung giọng; phân biệt bằng cao độ." : cast.map(person => person.name + ": " + assignments.get(person.name)?.name).join(" · ")) : "";
    setStatus("Đang nghe giọng thiết bị… " + (castNote || narrator.name));
    selection.forEach((line, i) => {
      const utterance = new SpeechSynthesisUtterance(line.text);
      const person = cast.find(character => character.name === line.speaker);
      utterance.voice = (person && assignments.get(person.name)) || narrator;
      utterance.lang = utterance.voice.lang;
      utterance.rate = rate / 0.9 * contextualPace(locale, mode);
      if (person && distinctCount < cast.length) utterance.pitch = person.gender === "female" ? 1.1 : 0.9;
      utterance.onend = () => { if (current === playbackId.current && i === selection.length - 1) setStatus("Đã phát xong. " + (castNote || narrator.name)); };
      utterance.onerror = (event) => {
        if (current === playbackId.current && event.error !== "canceled" && event.error !== "interrupted") {
          synth.cancel();
          setStatus("Không phát được giọng đọc. Có thể tiếp tục bằng văn bản.");
        }
      };
      synth.speak(utterance);
    });
  }
  return (
    <div className={"learning-page " + styles.root}>
      <header className="section-page__header">
        <button type="button" className="button button--ghost" style={touch} onClick={onBack}>← Thư viện</button>
        <p className="eyebrow">READ &amp; EXPLORE · NGÀY {lesson.day} · {lesson.topic}</p>
        <h1>{lesson.titleVi}</h1>
        <p>Một chủ đề, hai ngôn ngữ. Đọc một ý tưởng, nghe một câu chuyện rồi tự nói lại.</p>
        <p><strong>Bối cảnh:</strong> {lesson.setting}</p><p className="ll-note">{lesson.bridge}</p>
        <small>{lesson.source} Không tính Done, điểm hay streak.</small>
      </header>
      <section className="ll-guide" aria-label="Chọn ngôn ngữ và nội dung">
        <div className="ll-actions" role="group" aria-label="Ngôn ngữ">
          {(["en", "zh"] as const).map(value => <button key={value} type="button" style={touch}
            className={lang === value ? "button button--primary" : "button button--ghost"}
            aria-pressed={lang === value} onClick={() => { stop(); setLang(value); setModel(false); }}>{value === "en" ? "English" : "中文 · Tiếng Trung"}</button>)}
        </div>
        <h2 lang={lang === "zh" ? "zh-Hans" : "en"}>{track.title}</h2>
        <p>{track.level}</p>
        <div className="ll-actions" role="group" aria-label="Nội dung">
          {MODES.map(item => <button key={item.id} type="button" style={touch}
            className={mode === item.id ? "button button--primary" : "button button--ghost"}
            aria-pressed={mode === item.id} onClick={() => { stop(); setMode(item.id); setHideText(false); }}>{item.label}</button>)}
        </div>
        <section className={styles.voicePanel} aria-label="Giọng đọc và nguồn audio">
          {lang === "en" && <div className="ll-rate" role="group" aria-label="Giọng vùng miền tiếng Anh">
            <span>Accent</span>
            {ACCENTS.map(item => <button key={item.id} type="button" className="ll-chip" aria-pressed={accent === item.id} onClick={() => { stop(); saveAccent(item.id); }}>{item.label}</button>)}
          </div>}
          <div className="ll-voice"><strong>{prepared ? "Kokoro · AI voice" : "Giọng thiết bị · dự phòng"}</strong><span className="ll-note">{locale}</span></div>
          {prepared && (mode === "dialogue" ? <div className={styles.voiceList}>
            {track.characters.map(person => {
              const index = lines.findIndex(line => line.speaker === person.name);
              const segment = plan.segments[index];
              if (!segment) return null;
              const clip = assetFor(index);
              return <div key={person.name} className={styles.voiceRow}>
                <div><strong>{person.name} · {exploreVoiceName(segment.voice)}</strong><small>{segment.voice} · {person.gender === "female" ? "Nữ" : "Nam"}</small></div>
                <button type="button" className="ll-chip" disabled={!clip} onClick={() => play([lines[index]], index)}>Nghe thử Kokoro</button>
              </div>;
            })}
          </div> : <div className={styles.voiceRow}>
            <div><strong>{exploreVoiceName(plan.segments[0].voice)}</strong><small>{plan.segments[0].voice} · {mode === "reading" ? "Đọc sách" : "Kể chuyện"}</small></div>
            <button type="button" className="ll-chip" data-fx="listen" onClick={() => play()}>Nghe Kokoro</button>
          </div>)}
          <details open={!prepared}>
            <summary><strong>Voice Studio · Chọn giọng từng nhân vật</strong></summary>
            <p className="ll-note">Tự động ưu tiên giọng phù hợp. Chọn thủ công sẽ dùng giọng thiết bị thay cho MP3 Kokoro cố định. Tuổi là thông tin nhân vật, không phải tuổi giọng đã xác minh.</p>
            {activeSpeakers.map(speaker => {
              const person = track.characters.find(p => p.name === speaker);
              const index = mode === "dialogue" ? lines.findIndex(line => line.speaker === speaker) : 0;
              const automatic = mode === "dialogue" ? assignExploreVoices(track.characters, candidates).get(speaker) : mode === "story" ? (candidates.find(v => v.voiceURI !== candidates[0]?.voiceURI && voiceQuality(v) <= voiceQuality(candidates[0])) ?? candidates[0]) : candidates[0];
              const key = voiceKey(speaker);
              return <div className={styles.voiceRow} key={key} style={{flexWrap:"wrap"}}>
                <label style={{flex:"1 1 200px",minWidth:0}}><strong>{person ? person.name + " · " + person.age + " tuổi" : "Người dẫn chuyện"}</strong>
                  {person && <small>{person.role} · {person.gender === "female" ? "Nữ" : "Nam"}</small>}
                  <select className="ll-select" style={{width:"100%",minHeight:44}} value={voiceChoices[key] ?? ""} onChange={e => { stop(); const value = e.target.value; setVoiceChoices(old => ({...old,[key]:value})); }}>
                    <option value="">Tự động{automatic ? " · " + automatic.name : ""}</option>
                    {candidates.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
                    {voiceChoices[key] && !candidates.some(v => v.voiceURI === voiceChoices[key]) && <option value={voiceChoices[key]} disabled>Giọng đã lưu không có trên thiết bị</option>}
                  </select>
                </label>
                <button type="button" className="ll-chip" style={touch} disabled={!candidates.length || index < 0} onClick={() => play([lines[index]], undefined, true)}>Nghe thử giọng thiết bị</button>
              </div>;
            })}
            <button type="button" className="button button--ghost" style={touch} onClick={() => { stop(); setVoiceChoices(old => { const next = {...old}; activeSpeakers.forEach(s => delete next[voiceKey(s)]); return next; }); }}>Đặt lại tự động</button>
            {!candidates.length && <p className="ll-note">Chưa có giọng đúng ngôn ngữ trên thiết bị.</p>}
          </details>
          <p className="ll-note">{prepared?"Các MP3 có voice cố định; đổi accent chuyển đúng bộ MP3.":"Đang dùng giọng thiết bị; chọn tự động để trở về MP3 nếu bài có sẵn."}</p>
        </section>
        <p className="ll-note">{prepared ? "Kokoro · MP3 tạo trước; nghe lại không gọi API." : "Đang dùng giọng thiết bị (không phải Kokoro)."} {mode === "reading" ? "Nhịp đọc rõ ràng." : mode === "story" ? "Nhịp kể tự nhiên." : "Hai nhân vật, giọng nhất quán."} {lang === "zh" && "Tiếng Trung sơ cấp đọc chậm hơn một chút."}</p>
        <RatePicker rate={rate} onRate={value => { stop(); setRate(value); }} />
        <div className="ll-actions">
          <button type="button" className="button button--primary" style={touch} onClick={() => play()} disabled={!supported && !prepared}>{prepared ? "Nghe Kokoro · cả bài" : "Nghe giọng thiết bị"}</button>
          {prepared && supported && <button type="button" className="button button--ghost" style={touch} onClick={() => play(lines, undefined, true)}>Nghe bằng giọng thiết bị</button>}
          <button type="button" className="button button--ghost" style={touch} onClick={stop}>Dừng</button>
          <button type="button" className="button button--ghost" style={touch} aria-pressed={hideText} onClick={() => setHideText(v => !v)}>{hideText ? "Mở văn bản" : "Che văn bản để nghe"}</button>
        </div>
        <p className="ll-note" role="status">{status || (prepared ? "Audio tổng hợp Kokoro, không phải bản thu người thật." : supported ? "Giọng tổng hợp của thiết bị, không phải bản thu người thật." : "Thiết bị chưa hỗ trợ giọng đọc; vẫn có thể đọc và tự nói.")}</p>
        {!hideText && <>
          <div className="ll-actions">
            <button type="button" className="button button--ghost" style={touch} aria-pressed={showVi} onClick={() => setShowVi(v => !v)}>{showVi ? "Ẩn nghĩa" : "Hiện nghĩa tiếng Việt"}</button>
            {lang === "zh" && <button type="button" className="button button--ghost" style={touch} aria-pressed={showPinyin} onClick={() => setShowPinyin(v => !v)}>{showPinyin ? "Ẩn Pinyin" : "Hiện Pinyin"}</button>}
          </div>
          <div className="ll-actions"><button type="button" className="ll-chip" aria-pressed={paged} onClick={()=>movePosition(position,!paged)}>{paged?"Xem toàn bài":"Đọc từng đoạn"}</button>{paged&&<><button type="button" className="ll-chip" disabled={position<=0} onClick={()=>movePosition(position-1,true)}>← Trước</button><span>Đoạn {Math.min(position+1,lines.length)}/{lines.length}</span><button type="button" className="ll-chip" disabled={position>=lines.length-1} onClick={()=>movePosition(position+1,true)}>Tiếp →</button></>}</div>
          {mode === "reading" ? <article className={styles.paper} style={paper} aria-label="Trang sách">
            <p style={{fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "#765a3c"}}>Max Learning · Chapter {String(lesson.day).padStart(2,"0")}</p>
            <h2 lang={lang === "zh" ? "zh-Hans" : "en"} style={{fontFamily: "Georgia, serif", fontSize: "clamp(25px, 5vw, 38px)", lineHeight: 1.2, marginBlock: 16}}>{track.title}</h2>
            {lesson.id===EXPLORE_DEMO.id?<TeaIllustration/>:<div className={styles.scene} role="img" aria-label={lesson.setting}><PixelStoryArt topic={lesson.topic} id={lesson.id}/></div>}
            <p style={{fontSize: 12, marginBlock: 12, color: "#765a3c"}}>Minh họa gốc · Max Learning</p>
            {visibleLines.map(({line,i}) => <div key={lang+mode+i} style={{marginBlock: 20}}>
              <GlossedLine line={line} keywords={track.keywords} lang={lang} showVi={showVi}/>
              {lang === "zh" && showPinyin && <p style={{color: "#765a3c", lineHeight: 1.7}}>{line.pinyin}</p>}

            </div>)}
            <footer style={{borderTop: "1px solid #d9c6a6", paddingTop: 16, fontSize: 14, lineHeight: 1.6}}>
              <strong>Nguồn &amp; tham khảo</strong><p>{lesson.source}</p>
              <p>{lesson.reference.author} · <a style={{color: "#365d4c", textDecoration: "underline"}} href={lesson.reference.url} target="_blank" rel="noopener noreferrer">{lesson.reference.title} ↗</a></p>
              <p>{lesson.reference.note}</p><p style={{textAlign: "center"}}>— {String(lesson.day).padStart(2,"0")} —</p>
            </footer>
          </article> : <>
            {mode === "dialogue" && <div className={styles.cast} aria-label="Nhân vật hội thoại">{track.characters.map(person => <div key={person.name} className={styles.person}><strong>{person.name}</strong><small>{person.role} · {person.gender === "female" ? "Nữ" : "Nam"} · {person.age} tuổi</small></div>)}<p className="ll-note">Giọng chọn theo vai trò và giới tính nhân vật; tuổi là thông tin hư cấu, không phải tuổi của diễn viên đọc. MP3 Kokoro nếu đã tạo, nếu không dùng giọng thiết bị.</p></div>}
            {mode === "story" && <figure style={{margin: "16px 0"}}>{lesson.id===EXPLORE_DEMO.id?<TeaIllustration story/>:<div className={styles.scene} role="img" aria-label={lesson.setting}><PixelStoryArt topic={lesson.topic} id={lesson.id}/></div>}<figcaption className="ll-note">Bối cảnh: {lesson.setting}</figcaption></figure>}
            {visibleLines.map(({line,i}) => <div key={lang+mode+i} style={mode === "dialogue" ? {border: "1px solid #b7a78d", borderRadius: 14, padding: 14, margin: "12px 0", marginLeft: i % 2 ? "8%" : 0, marginRight: i % 2 ? 0 : "8%", overflowWrap: "anywhere"} : {marginBlock: 16}}>
              {line.speaker && <strong>{line.speaker}</strong>}
              <GlossedLine line={line} keywords={track.keywords} lang={lang} showVi={showVi}/>
              {lang === "zh" && showPinyin && <p>{line.pinyin}</p>}

              {mode === "dialogue" && <button type="button" className="button button--ghost" style={touch} disabled={!supported && !assetFor(i)} onClick={() => play([line], i)}>{assetFor(i) ? "Kokoro · câu " : "Giọng thiết bị · câu "}{i + 1}</button>}
            </div>)}
            {mode === "dialogue" && <section aria-label="Từ khóa hội thoại" style={{marginTop: 24}}>
              <h3>Keywords &amp; Useful Chunks</h3><p>Mở từng cụm để học nghĩa, cách dùng và ví dụ mới.</p>
              {track.keywords.map(item => <details key={item.term} style={{borderBottom: "1px solid #b7a78d", paddingBlock: 8}}>
                <summary style={{...touch, paddingBlock: 10, cursor: "pointer"}}><strong>{item.term}</strong> {"pinyin" in item && <span> · {item.pinyin}</span>} — {item.meaning}</summary>
                <p>{item.explanation}</p><p lang={lang === "zh" ? "zh-Hans" : "en"}>{item.example}</p><p className="ll-note">{item.exampleVi}</p>
              </details>)}
            </section>}
          </>}
        </>}
      </section>
      <section className="ll-guide">
        <h2>Vì sao nói như vậy?</h2>
        {track.phrases.map(phrase => <details key={phrase.term}><summary style={{...touch, paddingBlock: 10}}>{phrase.term}</summary><p>{phrase.explanation}</p></details>)}
      </section>
      <section className="ll-guide">
        <h2>Đến lượt bạn</h2>
        <p>{track.prompt}</p>
        <p>Hãy trả lời thành tiếng trước khi mở mẫu. So sánh ý, cách nói và thử lại một lần.</p>
        <button type="button" className="button button--primary" style={touch} aria-expanded={model} onClick={() => setModel(v => !v)}>{model ? "Ẩn mẫu" : "Mở câu trả lời mẫu"}</button>
        {model && <p lang={lang === "zh" ? "zh-Hans" : "en"} className="text-lg leading-relaxed">{track.model}</p>}
        <p className="ll-note">Tự luyện, không ghi âm, không lưu câu trả lời và không chấm điểm tự động.</p>
      </section>
      <StoryWorkshop key={lesson.id+":"+lang} lesson={lesson} lang={lang}/>
      <section className="ll-guide">
        <h2>Nghe ngoài đời</h2>
        <p>Tìm bài cùng chủ đề, có phụ đề và vừa sức. Kết quả tìm kiếm chưa được tuyển chọn.</p>
        <a className="button button--ghost" style={touch} href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(track.search)} target="_blank" rel="noopener noreferrer">Tìm bài nghe trên YouTube ↗</a>
      </section>
      <div className="ll-actions"><button type="button" className="button button--ghost" onClick={onBack}>Về thư viện</button>{lesson.day<EXPLORE_LIBRARY.length&&<button type="button" className="button button--primary" data-fx="book" onClick={onNext}>Bài tiếp theo →</button>}</div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccentPicker, RatePicker, stopSpeech, useSpeechSupported } from "@/components/listening/labShared";
import { pickVoices, readAccent, readVoiceName } from "@/lib/englishVoice";
import { EXPLORE_DEMO, type ExploreLanguage, type ExploreMode, type ExploreLine } from "@/lib/readExplore";

const MODES: { id: ExploreMode; label: string }[] = [
  { id: "reading", label: "Trang sách" }, { id: "story", label: "Câu chuyện" }, { id: "dialogue", label: "Hội thoại" },
];
const touch = { minHeight: 44 };

export function ReadExplore() {
  const [lang, setLang] = useState<ExploreLanguage>("en");
  const [mode, setMode] = useState<ExploreMode>("reading");
  const [showVi, setShowVi] = useState(false);
  const [showPinyin, setShowPinyin] = useState(true);
  const [hideText, setHideText] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [status, setStatus] = useState("");
  const [model, setModel] = useState(false);
  const supported = useSpeechSupported();
  const track = EXPLORE_DEMO.tracks[lang];
  const lines: ExploreLine[] = track[mode];

  useEffect(() => stopSpeech, []);
  function stop() { stopSpeech(); setStatus(""); }
  function play() {
    stop();
    if (!supported) { setStatus("Trình duyệt không hỗ trợ đọc văn bản."); return; }
    const synth = window.speechSynthesis;
    const accent = readAccent();
    const all = synth.getVoices();
    const normalize = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace(/_/g, "-");
    const voices = lang === "en"
      ? pickVoices(all, accent, readVoiceName(accent)).filter(v => normalize(v) === accent.toLowerCase())
      : all.filter(v => /^(zh-cn|zh-hans|cmn)(-|$)/.test(normalize(v)));
    if (!voices.length) {
      setStatus("Chưa có giọng phù hợp. Hãy thêm giọng trong cài đặt thiết bị, tải lại hoặc thử lại khi giọng đã nạp.");
      return;
    }
    const speakers = [...new Set(lines.map(line => line.speaker ?? ""))];
    setStatus("Đang nghe…");
    lines.forEach((line, i) => {
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.voice = voices[speakers.indexOf(line.speaker ?? "") % voices.length];
      utterance.lang = utterance.voice.lang;
      utterance.rate = rate;
      utterance.onend = () => { if (i === lines.length - 1) setStatus("Đã phát xong."); };
      utterance.onerror = (event) => {
        if (event.error !== "canceled" && event.error !== "interrupted") {
          synth.cancel();
          setStatus("Không phát được giọng đọc. Có thể tiếp tục bằng văn bản.");
        }
      };
      synth.speak(utterance);
    });
  }
  return (
    <div className="learning-page">
      <header className="section-page__header">
        <Link href="/learning" className="button button--ghost" style={touch}>← Learning</Link>
        <p className="eyebrow">READ &amp; EXPLORE · BẢN THỬ NGHIỆM 01</p>
        <h1>{EXPLORE_DEMO.titleVi}</h1>
        <p>Một chủ đề, hai ngôn ngữ. Đọc một ý tưởng, nghe một câu chuyện rồi tự nói lại.</p>
        <small>{EXPLORE_DEMO.source} Không tính Done, điểm hay streak.</small>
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
        {lang === "en" && <AccentPicker />}
        <RatePicker rate={rate} onRate={value => { stop(); setRate(value); }} />
        <div className="ll-actions">
          <button type="button" className="button button--primary" style={touch} onClick={play} disabled={!supported}>Nghe phần này</button>
          <button type="button" className="button button--ghost" style={touch} onClick={stop}>Dừng</button>
          <button type="button" className="button button--ghost" style={touch} aria-pressed={hideText} onClick={() => setHideText(v => !v)}>{hideText ? "Mở văn bản" : "Che văn bản để nghe"}</button>
        </div>
        <p className="ll-note" role="status">{status || (supported ? "Giọng tổng hợp của thiết bị, không phải bản thu người thật." : "Thiết bị chưa hỗ trợ giọng đọc; vẫn có thể đọc và tự nói.")}</p>
        {!hideText && <>
          <div className="ll-actions">
            <button type="button" className="button button--ghost" style={touch} aria-pressed={showVi} onClick={() => setShowVi(v => !v)}>{showVi ? "Ẩn nghĩa" : "Hiện nghĩa tiếng Việt"}</button>
            {lang === "zh" && <button type="button" className="button button--ghost" style={touch} aria-pressed={showPinyin} onClick={() => setShowPinyin(v => !v)}>{showPinyin ? "Ẩn Pinyin" : "Hiện Pinyin"}</button>}
          </div>
          {lines.map((line, i) => <div key={i} className="my-4">
            {line.speaker && <strong>{line.speaker}</strong>}
            <p lang={lang === "zh" ? "zh-Hans" : "en"} className="text-lg leading-relaxed">{line.text}</p>
            {lang === "zh" && showPinyin && <p>{line.pinyin}</p>}
            {showVi && <p className="ll-note">{line.vi}</p>}
          </div>)}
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
      <section className="ll-guide">
        <h2>Nghe ngoài đời</h2>
        <p>Tìm bài cùng chủ đề, có phụ đề và vừa sức. Kết quả tìm kiếm chưa được tuyển chọn.</p>
        <a className="button button--ghost" style={touch} href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(track.search)} target="_blank" rel="noopener noreferrer">Tìm bài nghe trên YouTube ↗</a>
      </section>
    </div>
  );
}

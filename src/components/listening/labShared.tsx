"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { PixelWave } from "@/components/PixelWave";
import { emitLearningFx, scoreFx } from "@/lib/learningFx";
import { SpeakingRecorder } from "@/components/SpeakingRecorder";
import {
  ACCENTS, ACCENT_CHANGED, accentVoices, hasAccentVoice, onlyBasicVoices, pickVoices, qualityLabel, readAccent, readVoiceName,
  saveAccent, saveVoiceName, voiceQuality, type EnglishAccent,
} from "@/lib/englishVoice";
import { readProfileStorage, writeProfileStorage } from "@/lib/learnerProfiles";
import {
  LAB_STORE_KEY, SPEAK_RATINGS, compareDictation, parseLabStore, speakingRetryFeedback, type DictationResult, type LabChoice, type LabLesson,
  type LabLine, type LabStore,
} from "@/lib/listeningLab";

/* ───────────── lưu trên máy (theo hồ sơ học đang chọn) ───────────── */

export const LAB_CHANGED = "listening-lab-changed";

export function loadLab(): LabStore {
  try {
    return parseLabStore(readProfileStorage(LAB_STORE_KEY));
  } catch {
    return parseLabStore(null);
  }
}

/** Trả về false khi trình duyệt không cho lưu (chế độ ẩn danh, hết chỗ). */
export function saveLab(store: LabStore): boolean {
  try {
    writeProfileStorage(LAB_STORE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(LAB_CHANGED));
    return true;
  } catch {
    return false;
  }
}

export function percent(value: number | null): string {
  return value === null ? "—" : `${Math.round(value * 100)}%`;
}

/* ───────────── giọng đọc của máy ───────────── */

const noop = () => () => {};
export function useSpeechSupported(): boolean {
  return useSyncExternalStore(noop, () => "speechSynthesis" in window, () => false);
}

/** Giọng chọn Anh-Mỹ / Anh-Anh, lưu theo thiết bị; mọi chỗ máy đọc tiếng Anh dùng chung. */
function subscribeAccent(onChange: () => void) {
  window.addEventListener(ACCENT_CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => { window.removeEventListener(ACCENT_CHANGED, onChange); window.removeEventListener("storage", onChange); };
}
function useVoiceName(accent: EnglishAccent): string | null {
  return useSyncExternalStore(subscribeAccent, () => readVoiceName(accent), () => null);
}

export function useAccent(): EnglishAccent {
  return useSyncExternalStore(subscribeAccent, readAccent, (): EnglishAccent => "en-US");
}

// getVoices() trả mảng mới mỗi lần gọi và có thể rỗng tới khi máy nạp xong: giữ bản đã nạp.
let voiceCache: SpeechSynthesisVoice[] = [];
function subscribeVoices(onChange: () => void) {
  const synth = window.speechSynthesis;
  if (!synth) return () => {};
  const update = () => { voiceCache = synth.getVoices(); onChange(); };
  update();
  synth.addEventListener?.("voiceschanged", update);
  return () => synth.removeEventListener?.("voiceschanged", update);
}
function useVoices(): SpeechSynthesisVoice[] {
  return useSyncExternalStore(subscribeVoices, () => voiceCache, () => voiceCache);
}

/** Đọc lần lượt từng câu; mỗi người nói một giọng cùng accent (hoặc một độ cao giọng nếu máy chỉ có một giọng). */
export function speakLines(lines: LabLine[], rate: number, handlers: { onLine?: (index: number) => void; onEnd?: () => void } = {}) {
  document.dispatchEvent(new Event("study-voice-start"));
  const synth = window.speechSynthesis;
  synth.cancel();
  const accent = readAccent();
  const ordered = pickVoices(synth.getVoices(), accent, readVoiceName(accent));
  const sameAccent = ordered.filter((voice) => voice.lang.replace("_", "-").toLowerCase() === accent.toLowerCase());
  // Người nói thứ hai, thứ ba chỉ dùng giọng tử tế; máy chỉ có một giọng tốt thì đổi độ cao giọng.
  const good = sameAccent.filter((voice, index) => index === 0 || voiceQuality(voice) <= 2);
  const voices = good.length ? good : ordered;
  const speakers = [...new Set(lines.map((line) => line.s ?? ""))];
  lines.forEach((line, index) => {
    const who = speakers.indexOf(line.s ?? "");
    const utterance = new SpeechSynthesisUtterance(line.t);
    utterance.lang = accent;
    utterance.rate = rate;
    if (voices.length) utterance.voice = voices[who % voices.length];
    utterance.pitch = voices.length > 1 ? 1 : [1, 0.8, 1.2][who % 3];
    utterance.onstart = () => handlers.onLine?.(index);
    if (index === lines.length - 1) {
      utterance.onend = () => handlers.onEnd?.();
      utterance.onerror = () => handlers.onEnd?.();
    }
    synth.speak(utterance);
  });
}

export function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

const RATES = [
  { value: 0.7, label: "Chậm" },
  { value: 0.9, label: "Vừa" },
  { value: 1, label: "Thường" },
] as const;

/** Chọn giọng Anh-Mỹ / Anh-Anh; báo khi máy chưa có giọng của accent đã chọn và cách thêm. */
export function AccentPicker() {
  const supported = useSpeechSupported();
  const accent = useAccent();
  const voices = useVoices();
  const chosen = useVoiceName(accent);
  if (!supported) return null;
  const missing = voices.length > 0 && !hasAccentVoice(voices, accent);
  const basic = onlyBasicVoices(voices, accent);
  const list = accentVoices(voices, accent);
  const selected = chosen && list.some((voice) => voice.name === chosen) ? chosen : "";
  const label = ACCENTS.find((item) => item.id === accent)!.label;
  return (
    <div className="ll-accent">
      <div className="ll-rate" role="radiogroup" aria-label="Giọng đọc tiếng Anh">
        <span>Giọng đọc</span>
        {ACCENTS.map((item) => (
          <button key={item.id} type="button" role="radio" className="ll-chip" aria-checked={accent === item.id} onClick={() => saveAccent(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      {list.length > 0 && (
        <div className="ll-voice">
          <label htmlFor={`ll-voice-${accent}`}>Giọng {label}</label>
          <select id={`ll-voice-${accent}`} className="ll-select" value={selected} onChange={(event) => saveVoiceName(accent, event.target.value || null)}>
            <option value="">Tự chọn giọng tốt nhất ({list[0].name})</option>
            {list.map((voice) => <option key={voice.name} value={voice.name}>{voice.name} · {qualityLabel(voice)}</option>)}
          </select>
          <button type="button" className="ll-chip" onClick={() => speakLines([{ t: "Hello! Would you like some tea? This is green tea from Thai Nguyen." }], 0.9)}>Nghe thử</button>
        </div>
      )}
      {basic && (
        <p className="ll-note">
          Máy chỉ có giọng {label} loại cơ bản nên nghe còn &ldquo;máy&rdquo;. Tải giọng tốt miễn phí rồi tải lại trang: iPhone/iPad vào Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Anh, chọn giọng có chữ &ldquo;Cao cấp&rdquo; hoặc &ldquo;Nâng cao&rdquo; (Premium/Enhanced); máy tính dùng Edge (giọng &ldquo;Natural&rdquo;) hoặc Chrome.
        </p>
      )}
      {missing && (
        <p className="ll-note" role="status">
          Máy này chưa có giọng {label}, đang đọc bằng giọng tiếng Anh khác. Thêm giọng: iPhone/iPad vào Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Anh; Android tìm mục &ldquo;Chuyển văn bản thành lời nói&rdquo; trong Cài đặt rồi tải giọng tiếng Anh ({accent === "en-GB" ? "Vương quốc Anh" : "Mỹ"}); máy tính dùng Chrome hoặc Edge.
        </p>
      )}
    </div>
  );
}

export function RatePicker({ rate, onRate }: { rate: number; onRate: (rate: number) => void }) {
  return (
    <div className="ll-rate" role="group" aria-label="Tốc độ đọc">
      <span>Tốc độ</span>
      {RATES.map((item) => (
        <button key={item.value} type="button" className="ll-chip" aria-pressed={rate === item.value} onClick={() => onRate(item.value)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

/** Nghe cả bài: mp3 thật nếu bài có, không thì giọng máy đọc từng câu. */
export function LabPlayer({ lesson, rate, onRate }: { lesson: LabLesson; rate: number; onRate: (rate: number) => void }) {
  const supported = useSpeechSupported();
  const [line, setLine] = useState<number | null>(null);
  const [plays, setPlays] = useState(0);
  const [failed, setFailed] = useState(false);
  const [audioPlaying,setAudioPlaying]=useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => stopSpeech, []);
  useEffect(() => { if (audioRef.current) audioRef.current.playbackRate = rate; }, [rate]);

  if (lesson.audioUrl) {
    return (
      <div className="ll-player">
        <PixelWave active={audioPlaying}/>
        <audio ref={audioRef} controls preload="none" src={lesson.audioUrl} aria-label={`Audio bài ${lesson.title}`}
          onPlay={(event) => { event.currentTarget.playbackRate = rate; setPlays((n) => n + 1); setAudioPlaying(true); }} onPause={()=>setAudioPlaying(false)} onEnded={()=>setAudioPlaying(false)} onError={() => {setFailed(true);setAudioPlaying(false);}} />
        <RatePicker rate={rate} onRate={onRate} />
        <p className="ll-note" aria-live="polite">
          {failed ? <>Không tải được audio từ VOA. </> : plays ? `Đã nghe ${plays} lần · ` : "Giọng thật của VOA (Anh-Mỹ, không đổi được) · "}
          {lesson.source}{lesson.sourceUrl && <> · <a href={lesson.sourceUrl} target="_blank" rel="noopener noreferrer">bài gốc</a></>}
        </p>
      </div>
    );
  }
  if (!supported) return <p className="ll-note">Trình duyệt này không có giọng đọc. Hãy mở bằng Chrome, Safari hoặc Edge.</p>;

  const playing = line !== null;
  return (
    <div className="ll-player">
      <PixelWave active={playing}/>
      <div className="ll-player__row">
        {playing ? (
          <button type="button" className="button button--primary" onClick={() => { stopSpeech(); setLine(null); }}>Dừng</button>
        ) : (
          <button type="button" className="button button--primary" onClick={() => {
            setPlays((n) => n + 1);
            setLine(0);
            speakLines(lesson.transcript, rate, { onLine: setLine, onEnd: () => setLine(null) });
          }}>{plays ? "Nghe lại cả bài" : "Nghe cả bài"}</button>
        )}
        <RatePicker rate={rate} onRate={onRate} />
      </div>
      <p className="ll-note" aria-live="polite">
        {playing ? `Đang đọc câu ${line + 1}/${lesson.transcript.length}…` : plays ? `Đã nghe ${plays} lần.` : `${lesson.transcript.length} câu · giọng đọc của máy (en-US).`}
      </p>
    </div>
  );
}

/* ───────────── trắc nghiệm ───────────── */

export function ChoiceQuestion({ item, n, name, picked, revealed, onPick }: {
  item: LabChoice; n: number; name: string; picked: number | null; revealed: boolean; onPick: (choice: number) => void;
}) {
  const right = picked === item.c;
  return (
    <fieldset className="ll-q" data-state={revealed ? (right ? "right" : "wrong") : undefined}>
      <legend><span className="ll-q__n">{n}.</span> {item.q}</legend>
      {item.a.map((answer, index) => {
        const mark = revealed && index === item.c ? "Đáp án đúng" : revealed && index === picked ? "Bạn chọn" : null;
        return (
          <label key={index} className="ll-option" data-mark={revealed ? (index === item.c ? "right" : index === picked ? "wrong" : undefined) : undefined}>
            <input type="radio" name={name} checked={picked === index} disabled={revealed} onChange={() => onPick(index)} />
            <span>{answer}</span>
            {mark && <em>{mark}</em>}
          </label>
        );
      })}
      {revealed && <p className="ll-q__why"><strong>{right ? "Đúng." : picked === null ? "Chưa chọn." : "Chưa đúng."}</strong> {item.why}</p>}
    </fieldset>
  );
}

/** Một nhóm câu hỏi chấm ngay; `onScore` nhận tỉ lệ đúng 0..1. */
export function QuizBlock({ id, items, previous, onScore }: { id: string; items: LabChoice[]; previous: number | null; onScore: (score: number) => void }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => items.map(() => null));
  const [revealed, setRevealed] = useState(false);
  const answered = picked.filter((value) => value !== null).length;
  const right = items.filter((item, index) => picked[index] === item.c).length;
  return (
    <div className="ll-quiz">
      {items.map((item, index) => (
        <ChoiceQuestion key={index} item={item} n={index + 1} name={`${id}-${index}`} picked={picked[index]} revealed={revealed}
          onPick={(choice) => setPicked((old) => old.map((value, i) => (i === index ? choice : value)))} />
      ))}
      <div className="ll-actions" aria-live="polite">
        {revealed ? (
          <>
            <p className="ll-score"><strong>{right}/{items.length} câu đúng</strong> — đã lưu điểm phần này.</p>
            <button type="button" className="button button--ghost" data-fx="retry" onClick={() => { setPicked(items.map(() => null)); setRevealed(false); }}>Làm lại</button>
          </>
        ) : (
          <>
            <button type="button" className="button button--primary" data-fx="result" disabled={answered < items.length} onClick={(event) => { const value=right/items.length; setRevealed(true); onScore(value); emitLearningFx(scoreFx(value),event.currentTarget); }}>
              Chấm điểm
            </button>
            <small>{answered < items.length ? `Đã chọn ${answered}/${items.length} câu.` : "Đã chọn đủ."}{previous !== null && ` Lần trước: ${percent(previous)}.`}</small>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────── chính tả ───────────── */

export function DictationLine({ n, line, rate, onScore }: { n: number; line: LabLine; rate: number; onScore: (score: number) => void }) {
  const supported = useSpeechSupported();
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<DictationResult | null>(null);
  const inputId = useId();
  return (
    <div className="ll-dict">
      <div className="ll-player__row">
        <button type="button" className="button button--ghost" disabled={!supported} onClick={() => speakLines([line], rate)}>Nghe câu {n}</button>
        <button type="button" className="button button--ghost" disabled={!supported} onClick={() => speakLines([line], 0.6)}>Nghe thật chậm</button>
      </div>
      <label htmlFor={inputId}>Gõ lại câu {n} bạn nghe được</label>
      <input id={inputId} className="ll-input" value={typed} autoComplete="off" autoCapitalize="off" spellCheck={false}
        onChange={(event) => { setTyped(event.target.value); setResult(null); }}
        onKeyDown={(event) => { if (event.key === "Enter" && typed.trim()) { const r = compareDictation(line.t, typed); setResult(r); onScore(r.score); emitLearningFx(scoreFx(r.score)); } }} />
      <div className="ll-actions">
        <button type="button" className="button button--primary" data-fx="result" disabled={!typed.trim()} onClick={() => { const r = compareDictation(line.t, typed); setResult(r); onScore(r.score); emitLearningFx(scoreFx(r.score)); }}>Kiểm tra</button>
      </div>
      {result && (
        <div className="ll-dict__result" aria-live="polite">
          <p><strong>{Math.round(result.score * 100)}% số từ đúng.</strong> Từ gạch dưới là từ bạn thiếu hoặc sai:</p>
          <p className="ll-dict__words">{result.words.map((word, index) => (
            <span key={index} data-ok={word.ok}>{word.ok ? word.w : <u>{word.w}</u>}</span>
          ))}</p>
          <p className="ll-note">Câu gốc: {line.t}</p>
        </div>
      )}
    </div>
  );
}

/* ───────────── nói theo ───────────── */

export function SpeakLine({ n, line, rate, rating, onRate }: { n: number; line: LabLine; rate: number; rating: number | null; onRate: (value: number) => void }) {
  const supported = useSpeechSupported();
  const [heard, setHeard] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [take, setTake] = useState(1);
  const feedback = speakingRetryFeedback(line.t, heard);
  return (
    <div className="ll-speak">
      <p className="ll-speak__line"><span className="ll-q__n">{n}.</span> {hidden ? <span className="ll-note">(đã che — nói lại không nhìn, rồi mở để so)</span> : line.t}</p>
      <div className="ll-player__row">
        <button type="button" className="button button--ghost" disabled={!supported} onClick={() => speakLines([line], rate)}>Nghe mẫu</button>
        <button type="button" className="ll-chip" aria-pressed={hidden} onClick={() => setHidden((value) => !value)}>{hidden ? "Mở câu" : "Che câu"}</button>
      </div>
      <p className="ll-note">Lần luyện {take}. Ghi âm và nghe lại nếu có micro; phần chép lời chỉ là gợi ý, không phải điểm phát âm.</p>
      <SpeakingRecorder key={take} language="en" onTranscript={setHeard}
        hint="Nghe lại bản ghi rồi so nhịp và độ rõ với mẫu. Audio chỉ ở bộ nhớ trang; chép lời tùy chọn chạy trên máy (có thể tải model khoảng 100MB)." />
      {heard && <p className="ll-note">Máy chép được: &ldquo;{heard}&rdquo;. Kết quả nhận dạng có thể thiếu hoặc sai từ; không dùng để chấm phát âm.</p>}
      <div className="ll-actions">
        <button type="button" className="button button--ghost" aria-expanded={showGuide} onClick={() => setShowGuide((value) => !value)}>
          {showGuide ? "Ẩn gợi ý luyện lại" : "Xem gợi ý luyện lại"}
        </button>
      </div>
      {showGuide && (
        <section className="ll-note" aria-label={`Gợi ý luyện nói câu ${n}`}>
          <p><strong>Cần làm tiếp:</strong> {feedback.nextStep}</p>
          {feedback.source === "asr" && (
            <p>{feedback.missing.length
              ? `Máy có thể chưa nhận ra: ${feedback.missing.slice(0, 6).join(", ")}${feedback.missing.length > 6 ? "…" : ""}.`
              : "Máy đã nhận ra các từ mẫu theo thứ tự; vẫn cần tự nghe để đánh giá."}</p>
          )}
          <ul>
            <li>Nghe mẫu và chú ý chỗ ngắt cụm, nhấn từ quan trọng.</li>
            <li>Nghe bản ghi của mình; tự nhận xét chỗ nào quá nhanh, thiếu rõ hoặc bị ngập ngừng.</li>
            <li>Nói lại, nghe lại rồi mới chọn mức tự chấm phía dưới.</li>
          </ul>
          <button type="button" className="button button--ghost" onClick={() => { stopSpeech(); setHeard(null); setTake((value) => value + 1); }}>
            Luyện lại câu này
          </button>
          <p>Thử lại không tự thay đổi điểm đã lưu; muốn cập nhật điểm hãy tự chọn mức chấm mới.</p>
        </section>
      )}
      <div className="ll-rate" role="radiogroup" aria-label={`Tự chấm câu ${n}`}>
        <span>Tự chấm</span>
        {SPEAK_RATINGS.map((item) => (
          <button key={item.value} type="button" role="radio" className="ll-chip" aria-checked={rating === item.value} onClick={() => onRate(item.value)}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

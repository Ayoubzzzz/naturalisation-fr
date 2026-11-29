"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { t } from "@/i18n";
import {
  clozeHidden,
  compareWord,
  inOrder,
  isBis,
  mastered,
  recall,
  sections as toSections,
  shuffledOrder,
  sungLines,
  tokens,
  clean,
  MASTERED_RECALL,
  type Section,
  type SectionProgress,
  type Song,
} from "@/lib/marseillaise";
import { randomSeed } from "@/lib/rng";
import { fmt } from "@/lib/text";

const M = t.marseillaise;
const KEY = "nfr:marseillaise:v1";
type Store = Record<string, SectionProgress>;
type Audio = { file: string; credit: string; licence: string; url: string };

function load(): Store {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as unknown;
    return v && typeof v === "object" ? (v as Store) : {};
  } catch {
    return {};
  }
}

function useSectionProgress() {
  const [store, setStore] = useState<Store>({});
  useEffect(() => setStore(load()), []);
  const update = useCallback((id: string, patch: (p: SectionProgress) => SectionProgress) => {
    const next = { ...load() };
    next[id] = patch(next[id] ?? {});
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* not remembered */
    }
    setStore(next);
  }, []);
  return [store, update] as const;
}

type Step = "listen" | "cloze" | "order" | "recall";
const STEPS: Step[] = ["listen", "cloze", "order", "recall"];

export function Marseillaise({ song, audio }: { song: Song; audio?: Audio }) {
  const all = useMemo(() => toSections(song), [song]);
  const [sectionId, setSectionId] = useState(all[0]!.id);
  const [step, setStep] = useState<Step>("listen");
  const [store, update] = useSectionProgress();
  const section = all.find((s) => s.id === sectionId)!;
  const done = (s: Step) => {
    const p = store[sectionId];
    if (!p) return false;
    return s === "listen" ? !!p.listened : s === "cloze" ? p.cloze === 3 : s === "order" ? !!p.order : (p.recall ?? 0) >= MASTERED_RECALL;
  };
  return (
    <div>
      <label htmlFor="section" className="mb-1 block font-semibold">
        {M.section}
      </label>
      <select id="section" className="field max-w-sm" value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
        {all.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
            {mastered(store[s.id]) ? ` ✓ ${M.mastered}` : ""}
          </option>
        ))}
      </select>

      <div role="tablist" aria-label="Étapes" className="mt-6 flex flex-wrap gap-2">
        {STEPS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            id={`tab-${s}`}
            aria-selected={step === s}
            aria-controls="step-panel"
            className={step === s ? "btn" : "btn-secondary"}
            onClick={() => setStep(s)}
          >
            {M.steps[s]}
            {done(s) && <span aria-label={M.mastered}> ✓</span>}
          </button>
        ))}
      </div>

      <div id="step-panel" role="tabpanel" aria-labelledby={`tab-${step}`} className="card mt-4">
        {step === "listen" && (
          <Listen key={sectionId} section={section} song={song} audio={audio} onDone={() => update(sectionId, (p) => ({ ...p, listened: true }))} />
        )}
        {step === "cloze" && (
          <Cloze key={sectionId} section={section} onLevel={(n) => update(sectionId, (p) => ({ ...p, cloze: Math.max(p.cloze ?? 0, n) as 0 | 1 | 2 | 3 }))} />
        )}
        {step === "order" && <Order key={sectionId} section={section} onDone={() => update(sectionId, (p) => ({ ...p, order: true }))} />}
        {step === "recall" && (
          <Recall key={sectionId} section={section} onScore={(s) => update(sectionId, (p) => ({ ...p, recall: Math.max(p.recall ?? 0, s) }))} />
        )}
      </div>
    </div>
  );
}

/* ---------- 1. Listen: speech synthesis, karaoke highlight, optional pause to repeat ---------- */

function frenchVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "fr-FR") ?? voices.find((v) => v.lang.startsWith("fr")) ?? null;
}

function Listen({ section, song, audio, onDone }: { section: Section; song: Song; audio?: Audio; onDone: () => void }) {
  const [withRefrain, setWithRefrain] = useState(section.id !== "refrain");
  const [repeat, setRepeat] = useState(false);
  const [rate, setRate] = useState(0.85);
  const [current, setCurrent] = useState<number | null>(null);
  const [supported, setSupported] = useState(true);
  const [hasVoice, setHasVoice] = useState(true);
  const run = useRef(0);
  const lines = useMemo(() => sungLines(section, song, withRefrain), [section, song, withRefrain]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const check = () => setHasVoice(!!frenchVoice() || window.speechSynthesis.getVoices().length === 0);
    check();
    window.speechSynthesis.addEventListener?.("voiceschanged", check);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", check);
      run.current++;
      window.speechSynthesis.cancel();
    };
  }, []);

  const stop = () => {
    run.current++;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* nothing playing */
    }
    setCurrent(null);
  };

  const play = () => {
    stop();
    const id = run.current;
    const voice = frenchVoice();
    const say = (i: number) => {
      if (id !== run.current) return;
      if (i >= lines.length) {
        setCurrent(null);
        onDone();
        return;
      }
      setCurrent(i);
      const u = new SpeechSynthesisUtterance(lines[i]!.text);
      u.lang = "fr-FR";
      if (voice) u.voice = voice;
      u.rate = rate;
      u.onend = () => {
        // In repeat mode, leave about as long as the line took to read, so it can be said aloud.
        const pause = repeat ? 900 + lines[i]!.text.length * 90 : 150;
        window.setTimeout(() => say(i + 1), pause);
      };
      u.onerror = () => id === run.current && setCurrent(null);
      window.speechSynthesis.speak(u);
    };
    say(0);
  };

  return (
    <div>
      <p className="mb-3">{M.listen.intro}</p>
      {!supported ? (
        <p className="badge-pending">{M.listen.noSpeech}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {current === null ? (
              <button type="button" className="btn" onClick={play}>
                ▶ {M.listen.play}
              </button>
            ) : (
              <button type="button" className="btn" onClick={stop}>
                ■ {M.listen.stop}
              </button>
            )}
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-5 w-5" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} />
              {M.listen.repeat}
            </label>
            {section.id !== "refrain" && (
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={withRefrain} onChange={(e) => setWithRefrain(e.target.checked)} />
                {M.listen.withRefrain}
              </label>
            )}
            <label className="flex items-center gap-2">
              {M.listen.speed}
              <select className="field w-auto" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
                <option value={0.7}>{M.listen.slow}</option>
                <option value={0.85}>{M.listen.normal}</option>
                <option value={1}>1×</option>
              </select>
            </label>
          </div>
          {!hasVoice && <p className="mt-2 text-sm text-muted">{M.listen.noVoice}</p>}
          <p className="mt-2 text-sm text-muted">{M.listen.voiceNote}</p>
        </>
      )}
      <ol className="mt-4 space-y-1 text-lg" aria-live="off">
        {lines.map((l, i) => (
          <li
            key={i}
            aria-current={current === i ? "true" : undefined}
            className={`rounded px-2 py-1 ${current === i ? "bg-accent-soft font-semibold" : ""} ${l.refrain ? "italic" : ""}`}
          >
            {l.text}
          </li>
        ))}
      </ol>
      {audio && (
        <figure className="mt-6">
          <figcaption className="mb-2 font-semibold">{M.listen.recording}</figcaption>
          <audio controls preload="none" src={audio.file} className="w-full" />
          <p className="mt-1 text-sm text-muted">
            {audio.credit} ·{" "}
            <a className="link" href={audio.url} rel="noopener noreferrer">
              {audio.licence}
            </a>
          </p>
        </figure>
      )}
    </div>
  );
}

/* ---------- 2. Fill in the blanks, three levels ---------- */

function Cloze({ section, onLevel }: { section: Section; onLevel: (n: 1 | 2 | 3) => void }) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [seed] = useState(randomSeed);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const hidden = useMemo(() => clozeHidden(section.lines, level, seed), [section, level, seed]);
  const lineTokens = useMemo(() => section.lines.map(tokens), [section]);
  const expected = (key: string) => {
    const [li, ti] = key.split(":").map(Number);
    return lineTokens[li!]![ti!]!.text;
  };
  const results = [...hidden].map((k) => compareWord(expected(k), answers[k] ?? ""));
  const ok = results.filter((r) => r !== "wrong").length;
  const allRight = checked && ok === hidden.size;

  const check = () => {
    setChecked(true);
    if (ok === hidden.size) {
      onLevel(level);
      if (level === 3) setFinished(true);
    }
  };
  const goto = (n: 1 | 2 | 3) => {
    setLevel(n);
    setAnswers({});
    setChecked(false);
  };

  return (
    <div>
      <p className="mb-1">{M.cloze.intro}</p>
      <p className="mb-4 font-semibold">{fmt(M.cloze.level, { n: level })}</p>
      <div className="space-y-2 text-lg leading-loose">
        {lineTokens.map((ts, li) => (
          <p key={li}>
            {ts.map((tok, ti) => {
              const key = `${li}:${ti}`;
              if (!hidden.has(key)) return <span key={ti}>{tok.text}</span>;
              const r = checked ? compareWord(tok.text, answers[key] ?? "") : null;
              const tone = r === "exact" ? "border-ok bg-ok-soft" : r === "accents" ? "border-warn bg-warn-soft" : r === "wrong" ? "border-bad bg-bad-soft" : "border-line";
              return (
                <span key={ti} className="inline-flex flex-col align-top">
                  <input
                    aria-label={fmt(M.cloze.missing, { line: li + 1 })}
                    autoCapitalize="off"
                    autoComplete="off"
                    spellCheck={false}
                    className={`mx-0.5 rounded border-2 bg-card px-1 text-ink ${tone}`}
                    style={{ width: `${Math.max(3, tok.text.length + 1)}ch` }}
                    value={answers[key] ?? ""}
                    readOnly={allRight}
                    onChange={(e) => {
                      setAnswers({ ...answers, [key]: e.target.value });
                      setChecked(false);
                    }}
                  />
                  {r === "wrong" && <span className="px-1 text-sm text-bad">{tok.text}</span>}
                  {r === "accents" && <span className="px-1 text-sm text-warn">{tok.text}</span>}
                </span>
              );
            })}
            {isBis(section.lines[li]!) && <span className="ml-2 text-sm text-muted">({M.listen.bis})</span>}
          </p>
        ))}
      </div>
      <div role="status" className="mt-4 font-semibold">
        {checked && (allRight ? (finished ? M.cloze.done : M.cloze.allRight) : fmt(M.cloze.score, { ok, total: hidden.size }))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {!allRight && (
          <button type="button" className="btn" onClick={check}>
            {M.cloze.check}
          </button>
        )}
        {allRight && level < 3 && (
          <button type="button" className="btn" onClick={() => goto((level + 1) as 2 | 3)}>
            {M.cloze.next}
          </button>
        )}
        {checked && !allRight && (
          <button type="button" className="btn-secondary" onClick={() => goto(level)}>
            {M.cloze.retry}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- 3. Put the lines back in order (buttons, so it works with a keyboard) ---------- */

function Order({ section, onDone }: { section: Section; onDone: () => void }) {
  const [order, setOrder] = useState(() => shuffledOrder(section.lines.length, randomSeed()));
  const [checked, setChecked] = useState(false);
  const right = inOrder(order);
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = order.slice();
    [next[i], next[j]] = [next[j]!, next[i]!];
    setOrder(next);
    setChecked(false);
  };
  return (
    <div>
      <p className="mb-4">{M.order.intro}</p>
      <ol className="space-y-2">
        {order.map((lineIndex, i) => {
          const bad = checked && lineIndex !== i;
          return (
            <li key={lineIndex} className={`flex items-center gap-2 rounded-lg border-2 p-2 ${bad ? "border-bad bg-bad-soft" : checked ? "border-ok bg-ok-soft" : "border-line"}`}>
              <span className="w-6 text-right text-muted">{i + 1}.</span>
              <span className="flex-1 text-lg">{clean(section.lines[lineIndex]!)}</span>
              <button type="button" className="btn-secondary min-h-10 px-3" aria-label={`${M.order.up} : ${clean(section.lines[lineIndex]!)}`} disabled={i === 0 || (checked && right)} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" className="btn-secondary min-h-10 px-3" aria-label={`${M.order.down} : ${clean(section.lines[lineIndex]!)}`} disabled={i === order.length - 1 || (checked && right)} onClick={() => move(i, 1)}>
                ↓
              </button>
            </li>
          );
        })}
      </ol>
      <div role="status" className="mt-4 font-semibold">
        {checked && (right ? M.order.right : M.order.wrong)}
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setChecked(true);
            if (right) onDone();
          }}
        >
          {M.order.check}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setOrder(shuffledOrder(section.lines.length, randomSeed()));
            setChecked(false);
          }}
        >
          {M.order.shuffle}
        </button>
      </div>
    </div>
  );
}

/* ---------- 4. Write it from memory ---------- */

function Recall({ section, onScore }: { section: Section; onScore: (s: number) => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof recall> | null>(null);
  return (
    <div>
      <p className="mb-3">{M.recall.intro}</p>
      {!result ? (
        <>
          <label htmlFor="recall" className="mb-1 block font-semibold">
            {M.recall.label}
          </label>
          <textarea id="recall" className="field min-h-60 text-lg" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
          <button
            type="button"
            className="btn mt-3"
            onClick={() => {
              const r = recall(section.lines, text);
              setResult(r);
              onScore(r.score);
            }}
          >
            {M.recall.check}
          </button>
        </>
      ) : (
        <>
          <p role="status" className="text-lg font-semibold">
            {result.score >= MASTERED_RECALL ? M.recall.great : fmt(M.recall.score, { pct: Math.round(result.score * 100) })}
          </p>
          <p className="mt-1 text-sm text-muted">{M.recall.legend}</p>
          <div className="mt-3 space-y-1 text-lg">
            {section.lines.map((l, li) => (
              <p key={li}>
                {tokens(l).map((tok, ti) =>
                  tok.word && !result.found.has(`${li}:${ti}`) ? (
                    <mark key={ti} className="bg-bad-soft text-bad underline decoration-2">
                      {tok.text}
                    </mark>
                  ) : (
                    <span key={ti}>{tok.text}</span>
                  ),
                )}
              </p>
            ))}
          </div>
          <button
            type="button"
            className="btn-secondary mt-4"
            onClick={() => {
              setResult(null);
              setText("");
            }}
          >
            {M.recall.retry}
          </button>
        </>
      )}
    </div>
  );
}

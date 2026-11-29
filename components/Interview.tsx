"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { t } from "@/i18n";
import { pickSession, review, SELF_RATINGS } from "@/lib/sm2";
import { speak, speechSupported, stopSpeaking } from "@/lib/speech";
import { useProgress } from "@/lib/storage";
import type { InterviewPromptT } from "@/lib/types";

const I = t.interview;

export function Interview({ prompts }: { prompts: InterviewPromptT[] }) {
  const categories = [...new Set(prompts.map((p) => p.category))];
  const [cat, setCat] = useState("all");
  const shown = prompts.filter((p) => cat === "all" || p.category === cat);
  return (
    <div>
      <div className="mb-4">
        <label htmlFor="cat" className="mb-1 block font-semibold">
          Catégorie
        </label>
        <select id="cat" className="field max-w-sm" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">{I.allCategories}</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <Drill key={cat} prompts={shown} />
      {categories
        .filter((c) => cat === "all" || c === cat)
        .map((c) => (
          <section key={c} className="mt-6">
            <h2 className="mb-2 text-xl font-bold">{c}</h2>
            <ul className="space-y-3">
              {shown
                .filter((p) => p.category === c)
                .map((p) => (
                  <li key={p.id} className="card">
                    <details>
                      <summary className="cursor-pointer text-lg font-semibold">{p.question}</summary>
                      <PromptBody p={p} />
                    </details>
                  </li>
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

function useCanSpeak() {
  const [ok, setOk] = useState(false); // false on the server, so the first render matches
  useEffect(() => setOk(speechSupported()), []);
  return ok;
}

function PromptBody({ p }: { p: InterviewPromptT }) {
  const canSpeak = useCanSpeak();
  return (
    <div className="mt-3">
      <p className="text-sm text-muted">
        {I.kinds[p.kind]}
        {p.needs_review && <span className="badge-pending ml-2">{I.draft}</span>}
      </p>
      <h3 className="mt-3 font-semibold">{I.modelAnswer}</h3>
      {p.kind === "personal" && <p className="mt-1 text-sm text-muted">{I.templateNote}</p>}
      <blockquote className="mt-2 border-l-4 border-accent bg-accent-soft p-3 text-lg">{p.modelAnswer}</blockquote>
      {canSpeak && (
        <button type="button" className="btn-secondary mt-2" onClick={() => (stopSpeaking(), speak(p.modelAnswer, { rate: 0.95 }))}>
          🔊 {I.listenModel}
        </button>
      )}
      <p className="mt-4 font-semibold">{I.tips}</p>
      <ul className="list-disc pl-6">
        {p.tips.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      {p.sampleAnswerOutline.length > 0 && (
        <>
          <p className="mt-2 font-semibold">{I.outline}</p>
          <ol className="list-decimal pl-6">
            {p.sampleAnswerOutline.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </>
      )}
      {p.linkedQuestionIds.length > 0 && (
        <Link className="btn-secondary mt-4" href={`/entrainement/?ids=${p.linkedQuestionIds.join(",")}`}>
          {I.factQcm}
        </Link>
      )}
    </div>
  );
}

/** Records from the microphone into memory only: the blob URL lives in this page and is never uploaded. */
function useRecorder() {
  const [state, setState] = useState<"idle" | "recording" | "denied">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const [supported, setSupported] = useState(false); // known only in the browser
  useEffect(() => setSupported("MediaRecorder" in window && !!navigator.mediaDevices?.getUserMedia), []);
  const clear = () =>
    setUrl((u) => {
      if (u) URL.revokeObjectURL(u);
      return null;
    });
  const start = async () => {
    clear();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })));
        setState("idle");
      };
      rec.current = r;
      r.start();
      setState("recording");
    } catch {
      setState("denied");
    }
  };
  const stop = () => rec.current?.state === "recording" && rec.current.stop();
  useEffect(
    () => () => {
      if (rec.current?.state === "recording") rec.current.stop();
    },
    [],
  );
  return { supported, state, url, start, stop, clear };
}

function Drill({ prompts }: { prompts: InterviewPromptT[] }) {
  const [progress, update] = useProgress();
  const [queue, setQueue] = useState<string[] | null>(null);
  const [pos, setPos] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [autoRead, setAutoRead] = useState(true);
  const canSpeak = useCanSpeak();
  const heading = useRef<HTMLParagraphElement>(null);
  const recorder = useRecorder();
  const p = queue && pos < queue.length ? prompts.find((x) => x.id === queue[pos]) : undefined;

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    if (!p || reveal) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [p, reveal]);
  useEffect(() => {
    if (!p) return;
    heading.current?.focus();
    if (autoRead) {
      stopSpeaking();
      speak(p.question, { rate: 0.95 });
    }
    // Only when a new question appears, not when the checkbox changes.
  }, [p?.id]);

  if (!prompts.length) return null;
  const start = () => {
    setQueue(pickSession(prompts.map((x) => x.id), progress?.cards ?? {}, new Date(), prompts.length));
    setPos(0);
    setReveal(false);
    setSeconds(0);
  };
  const rate = (quality: number) => {
    if (!p) return;
    update((prev) => ({ ...prev, cards: { ...prev.cards, [p.id]: review(prev.cards[p.id], quality, new Date()) } }));
    stopSpeaking();
    recorder.clear();
    setPos((n) => n + 1);
    setReveal(false);
    setSeconds(0);
  };

  return (
    <section className="card border-accent" aria-labelledby="oral">
      <h2 id="oral" className="text-xl font-bold">
        {I.drill}
      </h2>
      <p className="text-muted">{I.drillHelp}</p>
      {canSpeak && (
        <label className="mt-2 flex items-center gap-2">
          <input type="checkbox" className="h-5 w-5" checked={autoRead} onChange={(e) => setAutoRead(e.target.checked)} />
          {I.autoRead}
        </label>
      )}
      {!queue && (
        <button type="button" className="btn mt-4" onClick={start}>
          {t.practice.start}
        </button>
      )}
      {queue && !p && (
        <div className="mt-4">
          <p role="status">{I.sessionDone}</p>
          <button type="button" className="btn mt-3" onClick={start}>
            {t.practice.again}
          </button>
        </div>
      )}
      {p && (
        <div className="mt-4">
          <p className="text-sm text-muted">
            {pos + 1} / {queue!.length} · {p.category} · {I.kinds[p.kind]}
          </p>
          <p ref={heading} tabIndex={-1} className="mt-1 text-2xl font-bold outline-none">
            {p.question}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {canSpeak && (
              <button type="button" className="btn-secondary" onClick={() => (stopSpeaking(), speak(p.question, { rate: 0.95 }))}>
                🔊 {I.listen}
              </button>
            )}
            <span className="font-mono text-muted" aria-hidden="true">
              {I.timer} {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          </div>
          <p className="mt-3">{I.answerAloud}</p>
          {recorder.supported && (
            <div className="mt-2">
              {recorder.state === "recording" ? (
                <button type="button" className="btn" onClick={recorder.stop}>
                  ■ {I.stopRecord}
                </button>
              ) : (
                <button type="button" className="btn-secondary" onClick={recorder.start}>
                  ● {I.record}
                </button>
              )}
              <span role="status" className="ml-3 text-sm">
                {recorder.state === "recording" ? I.recording : recorder.state === "denied" ? I.noMic : ""}
              </span>
              {recorder.url && (
                <div className="mt-3">
                  <p className="font-semibold">{I.myRecording}</p>
                  <audio controls src={recorder.url} className="w-full" />
                  <button type="button" className="link mt-1 text-sm" onClick={recorder.clear}>
                    {I.deleteRecording}
                  </button>
                </div>
              )}
              <p className="mt-2 text-sm text-muted">{I.recordPrivacy}</p>
            </div>
          )}
          {reveal ? (
            <>
              <PromptBody p={p} />
              <fieldset className="mt-6">
                <legend className="font-semibold">{I.rate}</legend>
                <div className="mt-2 flex flex-wrap gap-3">
                  <button type="button" className="btn" onClick={() => rate(SELF_RATINGS.knew)}>
                    {I.rateGood}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => rate(SELF_RATINGS.hesitated)}>
                    {I.rateMedium}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => rate(SELF_RATINGS.didntKnow)}>
                    {I.rateBad}
                  </button>
                </div>
              </fieldset>
            </>
          ) : (
            <button type="button" className="btn mt-4" onClick={() => setReveal(true)}>
              {I.drillReveal}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { t } from "@/i18n";
import { drawExam, scoreExam, type ExamQuestion } from "@/lib/exam";
import { randomSeed } from "@/lib/rng";
import { qualityFromAnswer, review } from "@/lib/sm2";
import { useProgress } from "@/lib/storage";
import { fmt } from "@/lib/text";
import type { Blueprint, StudyItem } from "@/lib/types";
import { ChoiceList } from "./ChoiceList";
import { DraftNote, Sources, TypeTag } from "./bits";

type Phase =
  | { name: "intro" }
  | { name: "running"; questions: ExamQuestion[]; answers: (number | null)[]; current: number; endsAt: number; startedAt: number; confirming: boolean }
  | { name: "done"; questions: ExamQuestion[]; answers: (number | null)[]; timedOut: boolean; durationSec: number };

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export function ExamSimulator({ blueprint, items, themeLabels }: { blueprint: Blueprint; items: StudyItem[]; themeLabels: Record<string, string> }) {
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const [progress, update] = useProgress();
  const [now, setNow] = useState(() => Date.now());
  const [announce, setAnnounce] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const start = () => {
    const questions = drawExam(blueprint, items, randomSeed());
    const startedAt = Date.now();
    setPhase({ name: "running", questions, answers: questions.map(() => null), current: 0, startedAt, endsAt: startedAt + blueprint.durationMinutes * 60_000, confirming: false });
  };

  const finish = useCallback(
    (timedOut: boolean) => {
      setPhase((p) => {
        if (p.name !== "running") return p;
        const durationSec = Math.round((Math.min(Date.now(), p.endsAt) - p.startedAt) / 1000);
        const s = scoreExam(p.questions, p.answers, blueprint.passMark);
        const date = new Date();
        update((prog) => {
          const cards = { ...prog.cards };
          for (const r of s.results) cards[r.id] = review(cards[r.id], qualityFromAnswer(r.correct), date);
          return { ...prog, cards, exams: [{ date: date.toISOString(), correct: s.correct, total: s.total, passed: s.passed, durationSec }, ...prog.exams].slice(0, 20) };
        });
        return { name: "done", questions: p.questions, answers: p.answers, timedOut, durationSec };
      });
    },
    [blueprint.passMark, update],
  );

  // Timer
  useEffect(() => {
    if (phase.name !== "running") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [phase.name]);
  const remaining = phase.name === "running" ? phase.endsAt - now : 0;
  useEffect(() => {
    if (phase.name !== "running") return;
    if (remaining <= 0) {
      setAnnounce(t.exam.timeUp);
      finish(true);
      return;
    }
    const min = Math.ceil(remaining / 60_000);
    if ([10, 5, 1].includes(min) && remaining % 60_000 > 59_000) setAnnounce(fmt(t.exam.timeLeftAnnounce, { m: min }));
  }, [remaining, phase.name, finish]);

  // Move focus to the question heading when the question changes (keyboard + screen readers).
  const currentIndex = phase.name === "running" ? phase.current : -1;
  useEffect(() => {
    if (currentIndex >= 0) headingRef.current?.focus();
  }, [currentIndex]);

  if (phase.name === "intro") {
    return (
      <div>
        <button className="btn" onClick={start} type="button">
          {t.exam.start}
        </button>
        <History exams={progress?.exams ?? []} />
      </div>
    );
  }

  if (phase.name === "done") return <Result phase={phase} passMark={blueprint.passMark} themeLabels={themeLabels} onAgain={() => setPhase({ name: "intro" })} announce={announce} />;

  const q = phase.questions[phase.current]!;
  const answeredCount = phase.answers.filter((a) => a !== null).length;
  const setAnswer = (i: number) =>
    setPhase((p) => (p.name === "running" ? { ...p, answers: p.answers.map((a, k) => (k === p.current ? i : a)) } : p));
  const go = (i: number) => setPhase((p) => (p.name === "running" ? { ...p, current: Math.max(0, Math.min(p.questions.length - 1, i)), confirming: false } : p));

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-2 backdrop-blur">
        <span className="font-semibold">{fmt(t.exam.question, { n: phase.current + 1, total: phase.questions.length })}</span>
        <span className={`font-mono text-xl font-bold ${remaining < 5 * 60_000 ? "text-bad" : ""}`} role="timer" aria-label={t.exam.timeLeft}>
          {mmss(remaining)}
        </span>
      </div>
      <p className="sr-only" aria-live="assertive">
        {announce}
      </p>

      <div className="card">
        <div className="mb-2 flex flex-wrap gap-2 text-sm text-muted">
          <span>{themeLabels[q.theme]}</span>
          <TypeTag type={q.type} />
        </div>
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold outline-none">
          {q.question}
        </h2>
        <ChoiceList
          name={`q-${phase.current}`}
          legend={q.question}
          choices={q.order.map((o) => q.choices[o]!)}
          value={phase.answers[phase.current] ?? null}
          onChange={setAnswer}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-secondary" onClick={() => go(phase.current - 1)} disabled={phase.current === 0}>
          {t.exam.prev}
        </button>
        {phase.current < phase.questions.length - 1 ? (
          <button type="button" className="btn" onClick={() => go(phase.current + 1)}>
            {t.exam.next}
          </button>
        ) : null}
        <button type="button" className="btn-secondary ml-auto" onClick={() => setPhase((p) => (p.name === "running" ? { ...p, confirming: true } : p))}>
          {t.exam.finish}
        </button>
      </div>

      {phase.confirming && (
        <div role="alertdialog" aria-labelledby="confirm-text" className="card mt-4 border-accent">
          <p id="confirm-text" className="font-semibold">
            {fmt(t.exam.confirmFinish, { answered: answeredCount, total: phase.questions.length })}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={() => finish(false)} autoFocus>
              {t.exam.confirmYes}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setPhase((p) => (p.name === "running" ? { ...p, confirming: false } : p))}>
              {t.exam.confirmNo}
            </button>
          </div>
        </div>
      )}

      <nav aria-label={t.exam.overview} className="mt-6">
        <p className="mb-2 font-semibold">{t.exam.overview}</p>
        <ol className="grid grid-cols-8 gap-2 sm:grid-cols-10">
          {phase.questions.map((_, i) => {
            const done = phase.answers[i] !== null;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === phase.current ? "step" : undefined}
                  aria-label={`${i + 1}, ${done ? t.exam.answered : t.exam.unanswered}`}
                  className={`h-11 w-full rounded-md border-2 text-base font-semibold ${i === phase.current ? "border-accent" : "border-line"} ${done ? "bg-accent text-accent-ink" : "bg-card"}`}
                >
                  {i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}

function Result({
  phase,
  passMark,
  themeLabels,
  onAgain,
  announce,
}: {
  phase: Extract<Phase, { name: "done" }>;
  passMark: number;
  themeLabels: Record<string, string>;
  onAgain: () => void;
  announce: string;
}) {
  const s = useMemo(() => scoreExam(phase.questions, phase.answers, passMark), [phase, passMark]);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div>
      {phase.timedOut && <p className="card mb-4 border-warn bg-warn-soft font-semibold text-warn">{announce || t.exam.timeUp}</p>}
      <section className={`card ${s.passed ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft"}`} aria-labelledby="resultat">
        <h2 id="resultat" ref={ref} tabIndex={-1} className="text-2xl font-bold outline-none">
          {t.exam.resultTitle} : {fmt(t.exam.score, { correct: s.correct, total: s.total })}
        </h2>
        <p className="mt-1 text-lg font-semibold">{fmt(s.passed ? t.exam.passed : t.exam.failed, { pass: passMark })}</p>
      </section>

      <h2 className="h2">{t.exam.byTheme}</h2>
      <ul className="space-y-1">
        {Object.entries(s.perTheme).map(([theme, v]) => (
          <li key={theme} className="flex justify-between gap-4 border-b border-line py-1">
            <span>{themeLabels[theme]}</span>
            <span className="font-semibold">
              {v.correct} / {v.total}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex gap-3">
        <button type="button" className="btn" onClick={onAgain}>
          {t.exam.again}
        </button>
        <Link className="btn-secondary" href="/entrainement/?mode=wrong">
          {t.practice.modeWrong}
        </Link>
      </div>

      <h2 className="h2">{t.exam.review}</h2>
      <ol className="space-y-4">
        {phase.questions.map((q, i) => {
          const r = s.results[i]!;
          return (
            <li key={q.id} className={`card border-l-8 ${r.correct ? "border-l-ok" : "border-l-bad"}`}>
              <p className="text-sm text-muted">
                {i + 1}. {themeLabels[q.theme]}
              </p>
              <p className="font-bold">{q.question}</p>
              <p className="mt-2">
                <span className="font-semibold">{t.exam.yourAnswer} : </span>
                {r.chosen === null ? <em>{t.exam.noAnswer}</em> : q.choices[r.chosen]}
                <span className="sr-only">{r.correct ? " (correct)" : " (incorrect)"}</span>
              </p>
              {!r.correct && (
                <p>
                  <span className="font-semibold">{t.exam.correctAnswer} : </span>
                  {q.choices[q.correctIndex]}
                </p>
              )}
              {q.explanation && (
                <p className="mt-2">
                  <span className="font-semibold">{t.exam.explanation} : </span>
                  {q.explanation}
                </p>
              )}
              <Sources sources={q.sources} />
              {q.draft && <DraftNote />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function History({ exams }: { exams: { date: string; correct: number; total: number; passed: boolean }[] }) {
  return (
    <section className="mt-8" aria-labelledby="historique">
      <h2 id="historique" className="h2">
        {t.exam.history}
      </h2>
      {exams.length === 0 ? (
        <p className="text-muted">{t.exam.historyEmpty}</p>
      ) : (
        <ul className="space-y-1">
          {exams.slice(0, 10).map((e) => (
            <li key={e.date} className="flex justify-between gap-4 border-b border-line py-1">
              <span>{new Date(e.date).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</span>
              <span className={`font-semibold ${e.passed ? "text-ok" : "text-bad"}`}>
                {e.correct} / {e.total}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { t } from "@/i18n";
import { randomSeed, rng, shuffle } from "@/lib/rng";
import { isDue, isWrong, pickSession, qualityFromAnswer, review, SELF_RATINGS } from "@/lib/sm2";
import { useProgress } from "@/lib/storage";
import { fmt } from "@/lib/text";
import type { StudyItem } from "@/lib/types";
import { ChoiceList } from "./ChoiceList";
import { DraftNote, PendingNotice, Sources, TypeTag } from "./bits";

type Mode = "due" | "wrong" | "chapter";
type Session = { ids: string[]; index: number; done: number };

export function Practice({ items, themes }: { items: StudyItem[]; themes: { id: string; label: string }[] }) {
  const params = useSearchParams();
  const chapterIds = useMemo(() => (params.get("ids") ?? "").split(",").filter(Boolean), [params]);
  const [theme, setTheme] = useState(params.get("theme") ?? "all");
  const [mode, setMode] = useState<Mode>(chapterIds.length ? "chapter" : params.get("mode") === "wrong" ? "wrong" : "due");
  const [size, setSize] = useState(10);
  const [session, setSession] = useState<Session | null>(null);
  const [progress, update] = useProgress();
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const themeLabels = useMemo(() => Object.fromEntries(themes.map((th) => [th.id, th.label])), [themes]);

  const cards = progress?.cards ?? {};
  const pool = items.filter((i) => (mode === "chapter" ? chapterIds.includes(i.id) : theme === "all" || i.theme === theme));
  const now = new Date();
  const stats = {
    seen: pool.filter((i) => cards[i.id]).length,
    due: pool.filter((i) => cards[i.id] && isDue(cards[i.id], now)).length,
    wrong: pool.filter((i) => isWrong(cards[i.id])).length,
  };

  const start = () => {
    const ordered = shuffle(pool.map((i) => i.id), rng(randomSeed())); // random order among never-seen questions
    const ids = mode === "wrong" ? ordered.filter((id) => isWrong(cards[id])).slice(0, size) : pickSession(ordered, cards, new Date(), size);
    setSession({ ids, index: 0, done: 0 });
  };

  const record = (id: string, quality: number) =>
    update((p) => ({ ...p, cards: { ...p.cards, [id]: review(p.cards[id], quality, new Date()) } }));

  if (session) {
    if (session.ids.length === 0)
      return (
        <div className="card">
          <p>{mode === "wrong" ? t.practice.emptyWrong : t.practice.empty}</p>
          <button type="button" className="btn mt-4" onClick={() => setSession(null)}>
            {t.common.close}
          </button>
        </div>
      );
    if (session.index >= session.ids.length)
      return (
        <div className="card" role="status">
          <h2 className="text-2xl font-bold">{t.practice.done}</h2>
          <p className="mt-1">{fmt(t.practice.doneSummary, { n: session.done })}</p>
          <button type="button" className="btn mt-4" onClick={() => setSession(null)}>
            {t.practice.again}
          </button>
        </div>
      );
    const item = byId.get(session.ids[session.index]!)!;
    const next = () => setSession((s) => s && { ...s, index: s.index + 1, done: s.done + 1 });
    return (
      <div>
        <p className="mb-2 font-semibold" aria-live="polite">
          {fmt(t.practice.progressOf, { n: session.index + 1, total: session.ids.length })}
        </p>
        <PracticeCard key={item.id + session.index} item={item} themeLabel={themeLabels[item.theme] ?? ""} onRate={(q) => record(item.id, q)} onNext={next} />
      </div>
    );
  }

  return (
    <form
      className="card space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        start();
      }}
    >
      {mode !== "chapter" && (
        <div>
          <label htmlFor="theme" className="mb-1 block font-semibold">
            {t.practice.theme}
          </label>
          <select id="theme" className="field" value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="all">{t.themes.all}</option>
            {themes.map((th) => (
              <option key={th.id} value={th.id}>
                {th.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <fieldset>
        <legend className="mb-1 font-semibold">{t.practice.mode}</legend>
        <div className="flex flex-wrap gap-4">
          {(chapterIds.length ? (["chapter", "due", "wrong"] as const) : (["due", "wrong"] as const)).map((m) => (
            <label key={m} className="flex min-h-12 items-center gap-2">
              <input type="radio" name="mode" className="size-5" checked={mode === m} onChange={() => setMode(m)} />
              {m === "due" ? t.practice.modeDue : m === "wrong" ? t.practice.modeWrong : t.practice.modeChapter}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="size" className="mb-1 block font-semibold">
          {t.practice.sessionSize}
        </label>
        <select id="size" className="field max-w-40" value={size} onChange={(e) => setSize(Number(e.target.value))}>
          {[5, 10, 20, 40].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div>
        <p className="font-semibold">{t.practice.stats}</p>
        <ul className="text-muted">
          <li>{fmt(t.practice.statSeen, { n: stats.seen })}</li>
          <li>{fmt(t.practice.statDue, { n: stats.due })}</li>
          <li>{fmt(t.practice.statWrong, { n: stats.wrong })}</li>
        </ul>
      </div>
      <button type="submit" className="btn">
        {t.practice.start}
      </button>
    </form>
  );
}

function PracticeCard({ item, themeLabel, onRate, onNext }: { item: StudyItem; themeLabel: string; onRate: (q: number) => void; onNext: () => void }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [rated, setRated] = useState(false);
  const order = useMemo(() => shuffle([0, 1, 2, 3], rng(randomSeed())), []);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    if (checked || rated) nextBtn.current?.focus();
  }, [checked, rated]);

  const header = (
    <>
      <div className="mb-2 flex flex-wrap gap-2 text-sm text-muted">
        <span>{themeLabel}</span>
        <TypeTag type={item.type} />
      </div>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">
        {item.question}
      </h2>
    </>
  );
  const nextButton = (
    <button ref={nextBtn} type="button" className="btn mt-4" onClick={onNext}>
      {t.practice.next}
    </button>
  );

  if (item.status === "pending") {
    return (
      <div className="card">
        {header}
        <PendingNotice />
        {item.questionLink && (
          <p className="mt-2">
            <a className="link" href={item.questionLink.url} target="_blank" rel="noopener noreferrer">
              {t.practice.seeQuestion}
            </a>
          </p>
        )}
        <fieldset className="mt-4">
          <legend className="font-semibold">{t.practice.selfTitle}</legend>
          <p className="text-muted">{t.practice.selfHelp}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {(
              [
                ["knew", t.practice.knew],
                ["hesitated", t.practice.hesitated],
                ["didntKnow", t.practice.didntKnow],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className="btn-secondary"
                disabled={rated}
                onClick={() => {
                  onRate(SELF_RATINGS[k]);
                  setRated(true);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        {rated && nextButton}
      </div>
    );
  }

  const shown = order.map((o) => item.choices[o]!);
  const correctShown = order.indexOf(item.correctIndex);
  const ok = choice === correctShown;
  return (
    <div className="card">
      {header}
      <ChoiceList
        name={item.id}
        legend={item.question}
        choices={shown}
        value={choice}
        onChange={setChoice}
        disabled={checked}
        marks={checked ? shown.map((_, i) => (i === correctShown ? "ok" : i === choice ? "bad" : null)) : undefined}
      />
      {!checked ? (
        <button
          type="button"
          className="btn mt-4"
          disabled={choice === null}
          onClick={() => {
            setChecked(true);
            onRate(qualityFromAnswer(choice === correctShown));
          }}
        >
          {t.practice.check}
        </button>
      ) : (
        <div role="status" className="mt-4">
          <p className={`text-lg font-bold ${ok ? "text-ok" : "text-bad"}`}>{ok ? t.practice.correct : t.practice.incorrect}</p>
          {!ok && <p className="mt-1 font-semibold">{fmt(t.practice.answerWas, { answer: item.choices[item.correctIndex]! })}</p>}
          {item.explanation && (
            <div className="mt-3 rounded-lg bg-accent-soft p-3">
              <p className="font-semibold">{t.practice.why}</p>
              <p>{item.explanation}</p>
            </div>
          )}
          <Sources sources={item.sources} />
          {item.draft && <DraftNote compact={false} />}
          {nextButton}
        </div>
      )}
    </div>
  );
}

export function PracticeLink({ ids, children }: { ids: string[]; children: React.ReactNode }) {
  return (
    <Link className="btn" href={`/entrainement/?ids=${ids.join(",")}`}>
      {children}
    </Link>
  );
}

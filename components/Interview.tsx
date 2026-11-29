"use client";
import { useEffect, useRef, useState } from "react";
import { t } from "@/i18n";
import type { InterviewPromptT } from "@/lib/types";

export function Interview({ prompts }: { prompts: InterviewPromptT[] }) {
  const categories = [...new Set(prompts.map((p) => p.category))];
  const [cat, setCat] = useState("all");
  const shown = prompts.filter((p) => cat === "all" || p.category === cat);
  return (
    <div>
      <Drill prompts={shown} />
      <div className="mt-8">
        <label htmlFor="cat" className="mb-1 block font-semibold">
          Catégorie
        </label>
        <select id="cat" className="field" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">{t.interview.allCategories}</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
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

function PromptBody({ p }: { p: InterviewPromptT }) {
  return (
    <div className="mt-3">
      {p.needs_review && <span className="badge-pending">{t.interview.draft}</span>}
      <p className="mt-2 font-semibold">{t.interview.tips}</p>
      <ul className="list-disc pl-6">
        {p.tips.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      {p.sampleAnswerOutline.length > 0 && (
        <>
          <p className="mt-2 font-semibold">{t.interview.outline}</p>
          <ol className="list-decimal pl-6">
            {p.sampleAnswerOutline.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

function Drill({ prompts }: { prompts: InterviewPromptT[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const heading = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (index === null || reveal) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [index, reveal]);
  useEffect(() => {
    if (index !== null) heading.current?.focus();
  }, [index]);
  if (!prompts.length) return null;
  const pick = () => {
    let i = Math.floor(Math.random() * prompts.length);
    if (prompts.length > 1 && i === index) i = (i + 1) % prompts.length;
    setIndex(i);
    setReveal(false);
    setSeconds(0);
  };
  const p = index === null ? null : prompts[index % prompts.length]!;
  return (
    <section className="card border-accent" aria-labelledby="oral">
      <h2 id="oral" className="text-xl font-bold">
        {t.interview.drill}
      </h2>
      <p className="text-muted">{t.interview.drillHelp}</p>
      {p && (
        <div className="mt-4">
          <p ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
            {p.question}
          </p>
          <p className="mt-1 font-mono text-muted" aria-hidden="true">
            {t.interview.timer} {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </p>
          {reveal ? (
            <PromptBody p={p} />
          ) : (
            <button type="button" className="btn-secondary mt-3" onClick={() => setReveal(true)}>
              {t.interview.drillReveal}
            </button>
          )}
        </div>
      )}
      <button type="button" className="btn mt-4" onClick={pick}>
        {p ? t.interview.drillNext : t.practice.start}
      </button>
    </section>
  );
}

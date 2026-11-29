"use client";
import { useMemo, useState } from "react";
import { t } from "@/i18n";
import { fmt, matches } from "@/lib/text";
import type { StudyItem } from "@/lib/types";
import { DraftNote, PendingNotice, Sources, TypeTag } from "./bits";

export function QuestionBrowser({ items, themes }: { items: StudyItem[]; themes: { id: string; label: string }[] }) {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("all");
  const shown = useMemo(
    () => items.filter((i) => (theme === "all" || i.theme === theme) && (!query || matches(i.question, query))),
    [items, query, theme],
  );
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="q" className="mb-1 block font-semibold">
            {t.questions.search}
          </label>
          <input id="q" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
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
      </div>
      <p className="my-4 font-semibold" aria-live="polite">
        {fmt(t.questions.count, { n: shown.length })}
      </p>
      <ul className="space-y-3">
        {shown.map((i) => (
          <li key={i.id} className="card">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span>{themes.find((th) => th.id === i.theme)?.label}</span>
              <TypeTag type={i.type} />
              {i.origin === "custom" && <span>{t.questions.custom}</span>}
            </div>
            <p className="font-semibold">{i.question}</p>
            {i.questionLink && (
              <p className="text-sm">
                <a className="link" href={i.questionLink.url} target="_blank" rel="noopener noreferrer">
                  {i.questionLink.label}
                </a>
              </p>
            )}
            {i.status === "pending" ? (
              <PendingNotice compact />
            ) : (
              <details className="mt-2">
                <summary className="cursor-pointer font-semibold text-accent">{t.questions.showAnswer}</summary>
                <p className="mt-2">
                  <span className="font-semibold">{t.exam.correctAnswer} : </span>
                  {i.choices[i.correctIndex]}
                </p>
                {i.explanation && (
                  <p className="mt-1">
                    <span className="font-semibold">{t.practice.why} </span>
                    {i.explanation}
                  </p>
                )}
                <Sources sources={i.sources} />
                {i.draft && <DraftNote />}
              </details>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

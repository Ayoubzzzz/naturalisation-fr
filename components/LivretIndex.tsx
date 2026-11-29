"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { t } from "@/i18n";
import { matches } from "@/lib/text";

export type ChapterSummary = { id: string; part: string; title: string; text: string };

export function LivretIndex({ chapters }: { chapters: ChapterSummary[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => chapters.filter((c) => !query || matches(`${c.part} ${c.title} ${c.text}`, query)), [chapters, query]);
  const parts = [...new Set(shown.map((c) => c.part))];
  return (
    <div>
      <label htmlFor="recherche" className="mb-1 block font-semibold">
        {t.livret.search}
      </label>
      <input id="recherche" type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} />
      {shown.length === 0 && <p className="mt-4" role="status">{t.livret.noResults}</p>}
      {parts.map((part) => (
        <section key={part} className="mt-6">
          <h2 className="mb-2 text-xl font-bold">{part}</h2>
          <ul className="space-y-2">
            {shown
              .filter((c) => c.part === part)
              .map((c) => (
                <li key={c.id}>
                  <Link className="card block font-semibold text-accent no-underline hover:border-accent" href={`/livret/${c.id}/`}>
                    {c.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ExamSimulator } from "@/components/ExamSimulator";
import { t } from "@/i18n";
import { examReadiness } from "@/lib/exam";
import { getBlueprint, getStudyItems, themeLabel, themes } from "@/lib/content";
import { fmt } from "@/lib/text";

export const metadata: Metadata = { title: t.exam.title };

export default function ExamPage() {
  const blueprint = getBlueprint();
  const items = getStudyItems().filter((i) => i.status === "answered");
  const readiness = examReadiness(blueprint, items);
  const themeLabels = Object.fromEntries(themes.map((th) => [th.id, th.label]));
  return (
    <>
      <h1 className="h1">{t.exam.title}</h1>
      <p className="lead">{t.exam.intro}</p>
      {readiness.ready && blueprint ? (
        <>
          {readiness.draft && <p className="mb-4 text-muted"><span className="badge-pending mr-2">{t.draft.badge}</span>{t.exam.draftNote}</p>}
          <ExamSimulator blueprint={blueprint} items={items} themeLabels={themeLabels} />
        </>
      ) : (
        <section className="card border-warn" aria-labelledby="indispo">
          <h2 id="indispo" className="mb-2 text-xl font-bold">
            {t.exam.notReadyTitle}
          </h2>
          {readiness.ready ? null : readiness.reason === "no-blueprint" ? (
            <p>{t.exam.noBlueprint}</p>

          ) : (
            <>
              <p>{t.exam.notEnough}</p>
              <ul className="mt-2 list-disc pl-6">
                {readiness.shortfalls.map((s) => (
                  <li key={s.theme + s.type}>
                    {fmt(t.exam.shortfall, {
                      theme: themeLabel(s.theme),
                      type: s.type === "knowledge" ? t.themes.knowledge : t.themes.situation,
                      available: s.available,
                      needed: s.needed,
                    })}
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-3">{t.exam.meanwhile}</p>
          <Link className="btn mt-3" href="/entrainement/">
            {t.nav.practice}
          </Link>
        </section>
      )}
    </>
  );
}

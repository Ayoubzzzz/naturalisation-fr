import type { Metadata } from "next";
import { LivretIndex } from "@/components/LivretIndex";
import { t } from "@/i18n";
import { getChapters, getSources } from "@/lib/content";
import { plainText } from "@/lib/markdown";

export const metadata: Metadata = { title: t.livret.title };

export default function LivretPage() {
  const chapters = getChapters();
  const pdf = getSources().find((s) => s.doc === "livret-2026");
  return (
    <>
      <h1 className="h1">{t.livret.title}</h1>
      <p className="lead">{t.livret.intro}</p>
      {chapters.length === 0 ? (
        <div className="card border-warn">
          <p>{t.livret.missing}</p>
          {pdf && (
            <a className="btn mt-3" href={pdf.url} rel="noopener noreferrer">
              {t.livret.officialPdf}
            </a>
          )}
        </div>
      ) : (
        <LivretIndex chapters={chapters.map((c) => ({ id: c.id, part: c.part, title: c.title, text: plainText(c.markdown) }))} />
      )}
    </>
  );
}

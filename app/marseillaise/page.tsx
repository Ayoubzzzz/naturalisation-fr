import type { Metadata } from "next";
import { DraftNote } from "@/components/bits";
import { Marseillaise } from "@/components/Marseillaise";
import { t } from "@/i18n";
import { getMarseillaise, sourceLink } from "@/lib/content";
import { fmt } from "@/lib/text";

export const metadata: Metadata = { title: t.marseillaise.title };

export default function MarseillaisePage() {
  const m = getMarseillaise();
  return (
    <>
      <h1 className="h1">{t.marseillaise.title}</h1>
      <p className="lead">{t.marseillaise.intro}</p>
      {m ? (
        <>
          <Marseillaise song={{ refrain: m.refrain, couplets: m.couplets }} audio={m.audio} />
          <p className="mt-6 text-sm text-muted">
            {fmt(t.marseillaise.credit, { author: m.author, year: m.year, page: m.source.page })}{" "}
            <a className="link" href={sourceLink(m.source.doc, m.source.page).url} rel="noopener noreferrer">
              PDF
            </a>
          </p>
          <p className="mt-1 text-sm text-muted">{m.note}</p>
          {m.needs_review && <DraftNote />}
        </>
      ) : (
        <p>{t.marseillaise.missing}</p>
      )}
    </>
  );
}

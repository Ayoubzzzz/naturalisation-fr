import type { Metadata } from "next";
import { ResetProgress } from "@/components/ResetProgress";
import { t } from "@/i18n";
import { docLabel, getSources } from "@/lib/content";

export const metadata: Metadata = { title: t.about.title };

export default function AboutPage() {
  return (
    <>
      <h1 className="h1">{t.about.title}</h1>
      <p className="lead">{t.site.disclaimerLong}</p>
      <h2 className="h2">{t.about.sourcesTitle}</h2>
      <p>{t.about.sourcesIntro}</p>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        {getSources().map((s) => (
          <li key={s.doc}>
            <a className="link" href={s.pageUrl} rel="noopener noreferrer">
              {docLabel(s.doc)}
            </a>{" "}
            <span className="text-muted">({s.publishedLabel})</span>
          </li>
        ))}
      </ul>
      <h2 className="h2">{t.about.privacyTitle}</h2>
      <p className="mb-4">{t.about.privacy}</p>
      <ResetProgress />
      <h2 className="h2">{t.about.contactTitle}</h2>
      <p>{t.about.contact}</p>
    </>
  );
}

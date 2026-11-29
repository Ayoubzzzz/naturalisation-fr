import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/Markdown";
import { PracticeLink } from "@/components/Practice";
import { Sources } from "@/components/bits";
import { t } from "@/i18n";
import { getChapters, sourceLink } from "@/lib/content";
import { fmt } from "@/lib/text";

// Static export needs at least one path; "_" is a placeholder rendered as 404 when there are no chapters yet.
export function generateStaticParams() {
  const ids = getChapters().map((c) => ({ id: c.id }));
  return ids.length ? ids : [{ id: "_" }];
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getChapters().find((c) => c.id === id)?.title ?? t.livret.title };
}

export default async function ChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getChapters().find((ch) => ch.id === id);
  if (!c) notFound();
  return (
    <article>
      <p className="mb-2">
        <Link className="link" href="/livret/">
          ← {t.livret.back}
        </Link>
      </p>
      <p className="text-muted">{c.part}</p>
      <h1 className="h1">{c.title}</h1>
      <Sources title={fmt(t.livret.pages, { start: c.source.pageStart, end: c.source.pageEnd })} sources={[sourceLink("livret-2026", c.source.pageStart)]} />
      {c.keyPoints.length > 0 && (
        <aside className="card mt-6 border-accent bg-accent-soft" aria-labelledby="retenir">
          <h2 id="retenir" className="mb-2 text-xl font-bold">
            {t.livret.keyPoints}
          </h2>
          <ul className="list-disc space-y-1 pl-6">
            {c.keyPoints.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </aside>
      )}
      <div className="mt-6">
        <Markdown source={c.markdown} />
      </div>
      {c.linkedQuestionIds.length > 0 && (
        <div className="mt-8">
          <PracticeLink ids={c.linkedQuestionIds}>{t.livret.testMe}</PracticeLink>
        </div>
      )}
    </article>
  );
}

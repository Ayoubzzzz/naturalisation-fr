import type { Metadata } from "next";
import { t } from "@/i18n";
import { docLabel, getNews } from "@/lib/content";

export const metadata: Metadata = { title: t.news.title };

export default function NewsPage() {
  const news = getNews();
  return (
    <>
      <h1 className="h1">{t.news.title}</h1>
      <p className="lead">{t.news.intro}</p>
      {news.length === 0 ? (
        <p>{t.news.empty}</p>
      ) : (
        <ol className="space-y-4">
          {news.map((n) => (
            <li key={n.id} className="card">
              <article>
                <time dateTime={n.date} className="text-sm font-semibold text-muted">
                  {new Date(n.date + "T12:00:00").toLocaleDateString("fr-FR", { dateStyle: "long" })}
                </time>
                <h2 className="text-xl font-bold">{n.title}</h2>
                <p className="mt-1">{n.summary}</p>
                {n.affects.length > 0 && (
                  <p className="mt-1 text-sm text-muted">
                    {t.news.affects} : {n.affects.map(docLabel).join(", ")}
                  </p>
                )}
                <a className="link mt-2 inline-block" href={n.officialUrl} rel="noopener noreferrer">
                  {t.news.source}
                </a>
              </article>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

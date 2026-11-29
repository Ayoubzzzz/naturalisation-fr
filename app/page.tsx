import Link from "next/link";
import { t } from "@/i18n";
import { contentStatus } from "@/lib/content";
import { fmt } from "@/lib/text";

const CARDS = [
  { href: "/examen/", title: t.nav.exam, text: t.home.cards.exam },
  { href: "/entrainement/", title: t.nav.practice, text: t.home.cards.practice },
  { href: "/questions/", title: t.nav.questions, text: t.home.cards.questions },
  { href: "/livret/", title: t.nav.livret, text: t.home.cards.livret },
  { href: "/marseillaise/", title: t.nav.marseillaise, text: t.home.cards.marseillaise },
  { href: "/entretien/", title: t.nav.interview, text: t.home.cards.interview },
  { href: "/actualites/", title: t.nav.news, text: t.home.cards.news },
];

export default function Home() {
  const s = contentStatus();
  return (
    <>
      <h1 className="h1">{t.home.title}</h1>
      <p className="lead">{t.home.intro}</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="card block h-full text-ink no-underline hover:border-accent">
              <span className="text-xl font-bold text-accent">{c.title}</span>
              <span className="mt-1 block text-muted">{c.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="card mt-8" aria-labelledby="etat">
        <h2 id="etat" className="mb-2 text-xl font-bold">
          {t.home.statusTitle}
        </h2>
        <ul className="list-disc pl-6">
          <li>{fmt(t.home.statusOfficial, { n: s.official })}</li>
          <li>
            {fmt(t.home.statusReviewed, { n: s.answered })} ({fmt(t.home.statusVerified, { n: s.verified })})
          </li>
          <li>{fmt(t.home.statusChapters, { n: s.chapters })}</li>
        </ul>
        <p className="mt-2 text-muted">{t.home.statusNote}</p>
      </section>
    </>
  );
}

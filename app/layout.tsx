import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { t } from "@/i18n";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: { default: t.site.name, template: `%s · ${t.site.name}` },
  description: t.site.tagline,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8f3" },
    { media: "(prefers-color-scheme: dark)", color: "#171614" },
  ],
};

const OFFICIAL = [
  { href: "https://www.service-public.gouv.fr/particuliers/vosdroits/N111", label: "service-public.gouv.fr" },
  { href: "https://formation-civique.interieur.gouv.fr/", label: "formation-civique.interieur.gouv.fr" },
  { href: "https://www.france-education-international.fr/", label: "France Éducation International" },
  { href: "https://www.immigration.interieur.gouv.fr/", label: "immigration.interieur.gouv.fr" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-card focus:p-3">
          {t.site.skip}
        </a>
        <p className="border-b border-line bg-warn-soft px-4 py-2 text-center text-sm text-warn">{t.site.disclaimerShort}</p>
        <header className="border-b border-line bg-card">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <Link href="/" className="text-xl font-bold text-ink no-underline">
              {t.site.name}
            </Link>
            <Nav />
          </div>
        </header>
        <main id="contenu" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-line bg-card text-sm text-muted">
          <div className="mx-auto max-w-4xl space-y-3 px-4 py-6">
            <p>{t.site.disclaimerLong}</p>
            <p>
              <span className="font-semibold text-ink">{t.site.officialLinks} : </span>
              {OFFICIAL.map((l, i) => (
                <span key={l.href}>
                  {i > 0 && " · "}
                  <a className="link" href={l.href} rel="noopener noreferrer">
                    {l.label}
                  </a>
                </span>
              ))}
            </p>
            <p>
              <Link className="link" href="/a-propos/">
                {t.site.about}
              </Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

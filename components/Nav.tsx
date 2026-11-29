"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { t } from "@/i18n";

export const NAV = [
  { href: "/examen/", label: t.nav.exam },
  { href: "/entrainement/", label: t.nav.practice },
  { href: "/questions/", label: t.nav.questions },
  { href: "/livret/", label: t.nav.livret },
  { href: "/marseillaise/", label: t.nav.marseillaise },
  { href: "/entretien/", label: t.nav.interview },
  { href: "/actualites/", label: t.nav.news },
];

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = (href: string) => path === href || path === href.slice(0, -1) || path.startsWith(href);
  return (
    <nav aria-label="Navigation principale" className="w-full sm:w-auto">
      <button
        type="button"
        className="btn-secondary min-h-11 px-3 sm:hidden"
        aria-expanded={open}
        aria-controls="menu-principal"
        onClick={() => setOpen((o) => !o)}
      >
        {t.site.menu}
      </button>
      <ul id="menu-principal" className={`${open ? "flex" : "hidden"} mt-2 flex-col gap-1 sm:mt-0 sm:flex sm:flex-row sm:flex-wrap sm:gap-0`}>
        {NAV.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={current(n.href) ? "page" : undefined}
              className="block rounded-md px-3 py-2 font-medium text-ink no-underline hover:bg-accent-soft aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent"
            >
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

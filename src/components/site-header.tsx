import Link from "next/link";
import { Ant } from "@/components/ant";
import { ThemeToggle } from "@/components/theme-toggle";
import { profile } from "@/content/profile";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function SiteHeader({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).nav;
  const other: Locale = lang === "es" ? "en" : "es";

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/85 backdrop-blur-md">
      <a
        href="#contenido"
        className="sr-only rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        {t.skip}
      </a>
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-5 sm:px-8">
        <Link href={`/${lang}`} className="mr-auto flex items-center gap-2 font-mono text-sm font-semibold">
          <Ant className="h-5 w-4" rotate={90} />
          {profile.handle}
        </Link>

        <ul className="hidden items-center gap-6 text-sm text-muted sm:flex">
          <li>
            <a href="#historial" className="transition-colors hover:text-ink">
              {t.history}
            </a>
          </li>
          <li>
            <a href="#stack" className="transition-colors hover:text-ink">
              {t.stack}
            </a>
          </li>
          <li>
            <a href="#contacto" className="transition-colors hover:text-ink">
              {t.contact}
            </a>
          </li>
        </ul>

        <Link
          href={`/${other}`}
          hrefLang={other}
          aria-label={t.switchLangLabel}
          className="rounded-full border border-rule px-3 py-1.5 font-mono text-xs transition-colors hover:border-ink"
        >
          {other.toUpperCase()}
        </Link>
        <ThemeToggle label={t.themeLabel} />
      </nav>
    </header>
  );
}

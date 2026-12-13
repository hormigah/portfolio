import Link from 'next/link';
import { Ant } from '@/components/ant';
import { CommandPalette } from '@/components/command-palette/command-palette';
import { LangSwitch } from '@/components/lang-switch';
import { ThemeToggle } from '@/components/theme-toggle';
import { profile } from '@/content/profile';
import { tech, type TechId } from '@/content/tech';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { buildSkills, projectIndex } from '@/lib/career';

export function SiteHeader({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const other: Locale = lang === 'es' ? 'en' : 'es';

  const projects = projectIndex().map(({ project, company }) => ({
    id: project.id,
    name: project.name,
    company: company.name,
  }));
  // Solo tecnologías que aparecen en el historial, en el orden del stack.
  const techs = buildSkills(lang)
    .flatMap((group) => group.items)
    .map((item) => ({ id: item.id as TechId, label: tech[item.id].label }));

  return (
    <header
      className="sticky top-0 z-40 border-b border-rule bg-paper/85 backdrop-blur-md"
      // El header no se mueve durante las transiciones entre páginas.
      style={{ viewTransitionName: 'site-header' }}
    >
      <a
        href="#contenido"
        className="sr-only rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        {t.nav.skip}
      </a>
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-5 sm:gap-3 sm:px-8">
        <Link
          href={`/${lang}`}
          transitionTypes={['nav-back']}
          className="mr-auto flex items-center gap-2 font-mono text-sm font-semibold"
        >
          <Ant className="h-5 w-4" rotate={90} />
          {profile.handle}
        </Link>

        <ul className="mr-3 hidden items-center gap-6 text-sm text-muted md:flex">
          <li>
            <Link href={`/${lang}#historial`} className="transition-colors hover:text-ink">
              {t.nav.history}
            </Link>
          </li>
          <li>
            <Link href={`/${lang}#proyectos`} className="transition-colors hover:text-ink">
              {t.nav.projects}
            </Link>
          </li>
          <li>
            <Link href={`/${lang}#stack`} className="transition-colors hover:text-ink">
              {t.nav.stack}
            </Link>
          </li>
          <li>
            <Link href={`/${lang}#contacto`} className="transition-colors hover:text-ink">
              {t.nav.contact}
            </Link>
          </li>
        </ul>

        <CommandPalette lang={lang} email={profile.email} projects={projects} techs={techs} />
        <a
          href={`/${lang}/cv.pdf`}
          download={`Wilder-Villarraga-CV-${lang}.pdf`}
          aria-label={t.cv.downloadLabel}
          className="hidden h-9 items-center rounded-full border border-rule px-3 font-mono text-xs transition-colors hover:border-ink sm:flex"
        >
          CV ↓
        </a>
        <LangSwitch to={other} label={t.nav.switchLangLabel} />
        <ThemeToggle label={t.nav.themeLabel} />
      </nav>
    </header>
  );
}

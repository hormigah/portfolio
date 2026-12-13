import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useCareerNav } from '@/components/career/use-career-nav';
import { socialLinks } from '@/content/profile';
import type { TechId } from '@/content/tech';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { swapLocale } from '@/i18n/locale-path';
import { openTerminal } from '@/lib/events';
import { toggleTheme } from '@/lib/theme-client';
import type { Command } from './search';

export type PaletteData = {
  email: string;
  projects: { id: string; name: string; company: string }[];
  techs: { id: TechId; label: string }[];
};

/** Todos los comandos de la paleta, en el orden en que se muestran. */
export function usePaletteCommands(lang: Locale, { email, projects, techs }: PaletteData) {
  const t = getDictionary(lang);
  const p = t.palette;
  const router = useRouter();
  const pathname = usePathname();
  const { goTo, showTech } = useCareerNav(lang);
  const other: Locale = lang === 'es' ? 'en' : 'es';
  const [copied, setCopied] = useState(false);

  // "Correo copiado ✓" vuelve a "Copiar correo" después de un momento.
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  return useMemo<Command[]>(
    () => [
      { id: 'home', group: 'navigate', label: p.home, run: () => goTo() },
      {
        id: 'history',
        group: 'navigate',
        label: t.nav.history,
        keywords: 'timeline git',
        run: () => goTo('historial'),
      },
      {
        id: 'projects',
        group: 'navigate',
        label: t.nav.projects,
        keywords: 'portfolio casos cases',
        run: () => goTo('proyectos'),
      },
      {
        id: 'stack',
        group: 'navigate',
        label: t.nav.stack,
        keywords: 'skills',
        run: () => goTo('stack'),
      },
      {
        id: 'contact',
        group: 'navigate',
        label: t.nav.contact,
        keywords: 'email',
        run: () => goTo('contacto'),
      },
      ...projects.map((project): Command => ({
        id: `project-${project.id}`,
        group: 'projects',
        label: project.name,
        hint: project.company,
        run: () =>
          router.push(`/${lang}/projects/${project.id}`, { transitionTypes: ['nav-forward'] }),
      })),
      ...techs.map((tech): Command => ({
        id: `tech-${tech.id}`,
        group: 'filter',
        label: p.filterBy(tech.label),
        keywords: tech.label,
        run: () => showTech(tech.id),
      })),
      {
        id: 'terminal',
        group: 'actions',
        label: t.terminal.open,
        keywords: 'terminal shell bash console',
        run: openTerminal,
      },
      {
        id: 'theme',
        group: 'actions',
        label: p.theme,
        keywords: 'dark light oscuro claro',
        run: toggleTheme,
      },
      {
        id: 'lang',
        group: 'actions',
        label: p.lang,
        keywords: 'english español idioma language',
        run: () => router.push(swapLocale(pathname, other)),
      },
      {
        id: 'cv',
        group: 'actions',
        label: p.downloadCv,
        keywords: 'pdf resume hoja de vida',
        run: () => {
          const link = document.createElement('a');
          link.href = `/${lang}/cv.pdf`;
          link.download = `Wilder-Villarraga-CV-${lang}.pdf`;
          link.click();
        },
      },
      {
        id: 'copy-email',
        group: 'actions',
        label: copied ? `${p.emailCopied} ✓` : p.copyEmail,
        keywords: email,
        run: () => {
          navigator.clipboard?.writeText(email).then(() => setCopied(true));
          return 'keep-open';
        },
      },
      {
        id: 'email',
        group: 'actions',
        label: p.writeEmail,
        keywords: email,
        run: () => void (location.href = `mailto:${email}`),
      },
      ...socialLinks.map((link): Command => ({
        id: link.id,
        group: 'actions',
        label: p.openSocial(link.label),
        keywords: `${link.display} red social network`,
        run: () => void window.open(link.url, '_blank', 'noopener,noreferrer'),
      })),
    ],
    [
      p,
      t.nav,
      t.terminal.open,
      projects,
      techs,
      lang,
      other,
      pathname,
      email,
      copied,
      goTo,
      showTech,
      router,
    ]
  );
}

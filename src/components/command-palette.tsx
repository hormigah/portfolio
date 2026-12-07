'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useCareerNav } from '@/components/career/use-career-nav';
import { swapLocale } from '@/components/lang-switch';
import type { TechId } from '@/content/tech';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { socialLinks } from '@/content/profile';
import { openTerminal } from '@/lib/events';
import { toggleTheme } from '@/lib/theme-client';

type Props = {
  lang: Locale;
  email: string;
  projects: { id: string; name: string; company: string }[];
  techs: { id: TechId; label: string }[];
};

type Group = 'navigate' | 'projects' | 'filter' | 'actions';

type Command = {
  id: string;
  group: Group;
  label: string;
  hint?: string;
  keywords?: string;
  run: () => void | 'keep-open';
};

const GROUP_ORDER: Group[] = ['navigate', 'projects', 'filter', 'actions'];
/** Con la búsqueda vacía solo se muestran algunos filtros para no saturar. */
const FILTERS_WHEN_EMPTY = 6;

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const subscribeNoop = () => () => {};
const isMacSnapshot = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function CommandPalette({ lang, email, projects, techs }: Props) {
  const t = getDictionary(lang);
  const p = t.palette;
  const router = useRouter();
  const pathname = usePathname();
  const { goTo, showTech } = useCareerNav(lang);
  const other: Locale = lang === 'es' ? 'en' : 'es';

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const listId = useId();
  // null en el servidor: el atajo se muestra cuando ya sabemos el sistema operativo.
  const isMac = useSyncExternalStore(subscribeNoop, isMacSnapshot, () => null);

  const commands = useMemo<Command[]>(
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

  const results = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) {
      let filters = 0;
      return commands.filter((c) => c.group !== 'filter' || filters++ < FILTERS_WHEN_EMPTY);
    }
    return commands.filter((c) => {
      const haystack = normalize(`${c.label} ${c.hint ?? ''} ${c.keywords ?? ''}`);
      return words.every((w) => haystack.includes(w));
    });
  }, [commands, query]);

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: results.filter((c) => c.group === group),
  })).filter((g) => g.items.length);
  const ordered = grouped.flatMap((g) => g.items);
  const current = ordered[Math.min(active, ordered.length - 1)];

  // Abrir con ⌘K / Ctrl+K desde cualquier parte.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (current)
      document.getElementById(`${listId}-${current.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [current, listId]);

  const close = () => {
    setOpen(false);
    setQuery('');
    setActive(0);
  };

  const execute = (command: Command | undefined) => {
    if (!command) return;
    if (command.run() !== 'keep-open') close();
  };

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (i + 1) % Math.max(ordered.length, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i - 1 + ordered.length) % Math.max(ordered.length, 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      execute(current);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={p.open}
        className="flex h-9 items-center gap-2 rounded-full border border-rule px-3 text-xs text-muted transition-colors hover:border-ink hover:text-ink"
      >
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </g>
        </svg>
        {isMac !== null && (
          <kbd className="hidden font-mono text-[0.7rem] sm:inline">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-label={p.label}
        onClose={close}
        onClick={(event) => event.target === dialogRef.current && close()}
        className="mx-auto mt-[12vh] w-[min(40rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-rule bg-surface p-0 text-ink shadow-2xl backdrop:bg-ink/30 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 border-b border-rule px-4">
          <span aria-hidden className="font-mono text-sm text-accent">
            $
          </span>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={current ? `${listId}-${current.id}` : undefined}
            aria-label={p.placeholder}
            placeholder={p.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            className="h-14 w-full bg-transparent font-mono text-sm outline-none placeholder:text-muted focus-visible:outline-none"
          />
        </div>

        <div className="max-h-[min(26rem,60vh)] overflow-y-auto p-2">
          {ordered.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted">{p.empty(query)}</p>
          ) : (
            <ul id={listId} role="listbox" aria-label={p.label}>
              {grouped.map(({ group, items }) => (
                <li key={group} role="presentation">
                  <p
                    aria-hidden
                    className="px-3 pt-3 pb-1 font-mono text-[0.65rem] tracking-wide text-muted uppercase"
                  >
                    {p.groups[group]}
                  </p>
                  <ul role="presentation">
                    {items.map((command) => {
                      const selected = command === current;
                      return (
                        <li
                          key={command.id}
                          id={`${listId}-${command.id}`}
                          role="option"
                          aria-selected={selected}
                          onMouseMove={() => setActive(ordered.indexOf(command))}
                          onClick={() => execute(command)}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm aria-selected:bg-ink aria-selected:text-paper"
                        >
                          <span>{command.label}</span>
                          {command.hint && (
                            <span
                              className={`font-mono text-[0.7rem] ${selected ? 'text-paper/70' : 'text-muted'}`}
                            >
                              {command.hint}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="border-t border-rule px-4 py-2 font-mono text-[0.65rem] text-muted">
          {p.hint}
        </p>
      </dialog>
    </>
  );
}

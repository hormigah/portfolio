'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCareerNav } from '@/components/career/use-career-nav';
import { swapLocale } from '@/i18n/locale-path';
import type { TechId } from '@/content/tech';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { OPEN_TERMINAL } from '@/lib/events';
import type { TerminalData } from '@/lib/terminal';
import { toggleTheme } from '@/lib/theme-client';

type Line = { id: number; kind: 'input' | 'out' | 'error'; text: string };

const COMMANDS = [
  'help',
  'whoami',
  'ls',
  'cat',
  'open',
  'git',
  'grep',
  'theme',
  'lang',
  'clear',
  'history',
  'exit',
  'sudo',
];
const DIRS = ['experience/', 'projects/'];

/** Quita "~/" y "./" del inicio y normaliza mayúsculas. */
const cleanPath = (raw: string) =>
  raw
    .trim()
    .replace(/^~?\.?\//, '')
    .toLowerCase();

let lineId = 0;
const line = (kind: Line['kind'], text: string): Line => ({ id: ++lineId, kind, text });

export function Terminal({
  lang,
  data,
  email,
}: {
  lang: Locale;
  data: TerminalData;
  email: string;
}) {
  const t = getDictionary(lang).terminal;
  const router = useRouter();
  const pathname = usePathname();
  const { showTech } = useCareerNav(lang);
  const other: Locale = lang === 'es' ? 'en' : 'es';

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>(() => t.welcome.map((text) => line('out', text)));
  const [input, setInput] = useState('');
  // Historial de comandos para ↑/↓ y `history`: no se pinta, así que va en refs
  // y escribir en él no vuelve a renderizar el terminal.
  const historyRef = useRef<string[]>([]);
  const cursorRef = useRef<number | null>(null);

  const files = Object.keys(data.files);
  const listed = [...DIRS, ...files, 'cv.pdf'];
  // Las redes se abren con `open` y se autocompletan, pero no son archivos de `ls`.
  const allPaths = [...listed, ...data.social.map((link) => link.id)];

  // Abrir con Ctrl+` o desde la paleta / el pie de página.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.code === 'Backquote') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_TERMINAL, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_TERMINAL, onOpen);
    };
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
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [lines]);

  const print = (...out: Line[]) => setLines((current) => [...current, ...out]);
  const out = (...texts: string[]) => texts.map((text) => line('out', text));
  const err = (text: string) => line('error', text);

  /** Ejecuta un comando y devuelve lo que imprime. */
  const run = (raw: string): Line[] => {
    const [cmd = '', ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(' ');
    const path = cleanPath(arg);

    switch (cmd.toLowerCase()) {
      case '':
        return [];
      case 'help':
        return out(...t.help);
      case 'whoami':
        return out(...data.whoami);
      case 'ls': {
        if (!path)
          return out(listed.filter((p) => !p.includes('/') || p.endsWith('/')).join('   '));
        if (path.startsWith('experience'))
          return out(...data.experience.map((f) => `${f.name.padEnd(26)} ${f.title}`));
        if (path.startsWith('projects'))
          return out(...data.projects.map((f) => `${f.name.padEnd(26)} ${f.title}`));
        return [err(t.noFile('ls', arg))];
      }
      case 'cat': {
        if (!path) return [err(t.missingArg('cat <archivo>'))];
        if (path === 'cv.pdf') return [err(t.binary)];
        if (DIRS.some((d) => d.startsWith(path.replace(/\/$/, '')))) return [err(t.isDir(arg))];
        const file = data.files[path];
        return file ? out(...file) : [err(t.noFile('cat', arg))];
      }
      case 'open': {
        if (!path) return [err(t.missingArg('open <archivo>'))];
        if (path === 'cv.pdf') {
          const link = document.createElement('a');
          link.href = `/${lang}/cv.pdf`;
          link.download = `Wilder-Villarraga-CV-${lang}.pdf`;
          link.click();
          return out(t.opening('cv.pdf'));
        }
        const social = data.social.find((link) => link.id === path);
        if (social) {
          window.open(social.url, '_blank', 'noopener,noreferrer');
          return out(t.opening(social.label));
        }
        const id = path.replace(/^projects\//, '').replace(/\.md$/, '');
        const project = data.projects.find((p) => p.id === id || p.title.toLowerCase() === id);
        if (!project) return [err(t.noFile('open', arg))];
        setTimeout(() => {
          setOpen(false);
          router.push(`/${lang}/projects/${project.id}`, { transitionTypes: ['nav-forward'] });
        }, 350);
        return out(t.opening(project.title));
      }
      case 'git':
        if (rest[0] === 'log') return out(...data.gitLog);
        if (rest[0] === 'branch')
          return out(...data.branches.map((b) => (b === 'main' ? `* ${b}` : `  ${b}`)));
        return [err(t.gitUsage)];
      case 'grep': {
        if (!arg) return [err(t.missingArg('grep <tecnología>'))];
        const query = arg.toLowerCase().replace(/[^a-z0-9.+#]/g, '');
        const match = data.techs.find((tech) =>
          tech.label
            .toLowerCase()
            .replace(/[^a-z0-9.+#]/g, '')
            .startsWith(query)
        );
        if (!match) return [err(t.grepNone(arg))];
        setTimeout(() => {
          setOpen(false);
          showTech(match.id as TechId);
        }, 350);
        return out(t.grepOk(match.label));
      }
      case 'theme':
        toggleTheme();
        return out(t.themeDone);
      case 'lang':
        setTimeout(() => router.push(swapLocale(pathname, other)), 350);
        return out(t.opening(other.toUpperCase()));
      case 'history':
        return out(...historyRef.current.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`));
      case 'cd':
        return [err(t.readOnly)];
      case 'sudo':
        if (arg === 'hire-me') {
          setTimeout(() => (location.href = `mailto:${email}`), 900);
          return out(...t.sudoHire);
        }
        return [err(t.sudoDenied)];
      case 'exit':
        setOpen(false);
        return [];
      case 'clear':
        return [];
      default:
        return [err(t.notFound(cmd))];
    }
  };

  const submit = () => {
    const raw = input;
    setInput('');
    cursorRef.current = null;
    if (raw.trim()) historyRef.current = [...historyRef.current, raw];
    if (raw.trim().toLowerCase() === 'clear') {
      setLines([]);
      return;
    }
    print(line('input', raw), ...run(raw));
  };

  const complete = () => {
    const hasSpace = input.includes(' ');
    if (!hasSpace) {
      const matches = COMMANDS.filter((c) => c.startsWith(input.toLowerCase()));
      if (matches.length === 1) setInput(`${matches[0]} `);
      else if (matches.length > 1) print(line('input', input), ...out(matches.join('   ')));
      return;
    }
    const [cmd, ...rest] = input.split(' ');
    const partial = cleanPath(rest.join(' '));
    const matches = allPaths.filter((p) => p.startsWith(partial));
    if (matches.length === 1) setInput(`${cmd} ${matches[0]}`);
    else if (matches.length > 1) print(line('input', input), ...out(matches.join('   ')));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      complete();
    } else if (event.key === 'ArrowUp' && historyRef.current.length) {
      event.preventDefault();
      const history = historyRef.current;
      const cursor = cursorRef.current;
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      cursorRef.current = next;
      setInput(history[next]);
    } else if (event.key === 'ArrowDown' && cursorRef.current !== null) {
      event.preventDefault();
      const history = historyRef.current;
      const next = cursorRef.current + 1;
      if (next >= history.length) {
        cursorRef.current = null;
        setInput('');
      } else {
        cursorRef.current = next;
        setInput(history[next]);
      }
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  const prompt = (
    <span aria-hidden className="shrink-0 select-none">
      <span className="text-[#1aa9a1]">{lang === 'es' ? 'visitante' : 'visitor'}@hormigah</span>
      <span className="text-[#7088ff]">:~</span>
      <span className="text-[#98a1af]">$ </span>
    </span>
  );

  return (
    // Falso positivo de React Doctor: el clic en el <dialog> es un atajo de mouse (cerrar
    // al tocar el fondo, enfocar el campo). Con teclado: Esc nativo y el botón «esc ×».
    // react-doctor-disable-next-line react-doctor/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      aria-label={t.label}
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) setOpen(false);
        else inputRef.current?.focus();
      }}
      // Colores fijos: un terminal se ve como terminal en modo claro y oscuro.
      className="mx-auto mt-auto mb-0 h-[min(72vh,36rem)] w-full max-w-4xl overflow-hidden rounded-t-2xl border border-b-0 border-[#272d37] bg-[#0b0e13] p-0 font-mono text-[0.8rem] text-[#d7dce5] shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#272d37] px-4 py-2 text-[0.7rem] text-[#98a1af]">
          <span>{t.label}</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t.close}
            className="rounded px-2 py-0.5 transition-colors hover:bg-[#272d37] hover:text-white"
          >
            esc ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 leading-relaxed" aria-live="polite">
          {lines.map((l) => (
            <div
              key={l.id}
              className={`whitespace-pre-wrap break-words ${l.kind === 'error' ? 'text-[#ec5d8c]' : ''}`}
            >
              {l.kind === 'input' ? (
                <>
                  {prompt}
                  {l.text}
                </>
              ) : (
                l.text || ' '
              )}
            </div>
          ))}

          <label className="flex items-center">
            {prompt}
            <span className="sr-only">{t.inputLabel}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent text-[#d7dce5] caret-[#c38a12] outline-none focus-visible:outline-none"
            />
          </label>
          <div ref={bottomRef} />
        </div>
      </div>
    </dialog>
  );
}

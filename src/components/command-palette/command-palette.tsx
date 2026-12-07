'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { PaletteResults } from './palette-results';
import { PaletteTrigger } from './palette-trigger';
import { searchCommands, type Command } from './search';
import { usePaletteCommands, type PaletteData } from './use-palette-commands';

type Props = PaletteData & { lang: Locale };

/** Paleta de comandos (⌘K / Ctrl+K): navegar, abrir proyectos, filtrar y acciones. */
export function CommandPalette({ lang, ...data }: Props) {
  const p = getDictionary(lang).palette;
  const commands = usePaletteCommands(lang, data);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();

  const { grouped, ordered } = useMemo(() => searchCommands(commands, query), [commands, query]);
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
    const count = Math.max(ordered.length, 1);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (i + 1) % count);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i - 1 + count) % count);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      execute(current);
    }
  };

  return (
    <>
      <PaletteTrigger label={p.open} onOpen={() => setOpen(true)} />

      {/* Falso positivo de React Doctor: el clic solo cierra al tocar el fondo, un atajo
          de mouse. Con teclado, Esc cierra el <dialog> de forma nativa. */}
      {/* react-doctor-disable-next-line react-doctor/no-noninteractive-element-interactions */}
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
          <PaletteResults
            lang={lang}
            listId={listId}
            query={query}
            grouped={grouped}
            current={current}
            onHover={(command) => setActive(ordered.indexOf(command))}
            onRun={execute}
          />
        </div>

        <p className="border-t border-rule px-4 py-2 font-mono text-[0.65rem] text-muted">
          {p.hint}
        </p>
      </dialog>
    </>
  );
}

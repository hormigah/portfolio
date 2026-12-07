import { useSyncExternalStore } from 'react';

const subscribeNoop = () => () => {};
const isMacSnapshot = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Botón de la cabecera que abre la paleta, con el atajo del sistema operativo. */
export function PaletteTrigger({ label, onOpen }: { label: string; onOpen: () => void }) {
  // null en el servidor: el atajo se muestra cuando ya sabemos el sistema operativo.
  const isMac = useSyncExternalStore(subscribeNoop, isMacSnapshot, () => null);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={label}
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
  );
}

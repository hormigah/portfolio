'use client';

import { openTerminal } from '@/lib/events';

export function TerminalButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={openTerminal}
      className="font-mono text-xs text-muted transition-colors hover:text-ink"
    >
      <span aria-hidden className="text-accent">
        ${' '}
      </span>
      {label} <kbd className="ml-1 rounded border border-rule px-1 text-[0.65rem]">Ctrl `</kbd>
    </button>
  );
}

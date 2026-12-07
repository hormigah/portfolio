"use client";

import { useLayoutEffect } from "react";
import { applyStoredTheme, toggleTheme } from "@/lib/theme-client";

export function ThemeToggle({ label }: { label: string }) {
  // En desarrollo, Strict Mode limpia los atributos de <html> al remontar.
  useLayoutEffect(applyStoredTheme, []);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-rule/60 hover:text-ink"
    >
      {/* Sol en modo oscuro, luna en modo claro: lo decide el CSS, no el estado. */}
      <svg viewBox="0 0 24 24" className="hidden size-[18px] dark:block" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
      </svg>
      <svg viewBox="0 0 24 24" className="block size-[18px] dark:hidden" aria-hidden>
        <path
          d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/i18n/config';

/** Cambia de idioma conservando la página actual (/es/projects/x → /en/projects/x). */
export function swapLocale(pathname: string, to: Locale) {
  return pathname.replace(/^\/[^/]+/, `/${to}`);
}

export function LangSwitch({ to, label }: { to: Locale; label: string }) {
  const pathname = usePathname();
  return (
    <Link
      href={swapLocale(pathname, to)}
      hrefLang={to}
      aria-label={label}
      className="rounded-full border border-rule px-3 py-1.5 font-mono text-xs transition-colors hover:border-ink"
    >
      {to.toUpperCase()}
    </Link>
  );
}

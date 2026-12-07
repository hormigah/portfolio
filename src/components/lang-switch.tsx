'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { swapLocale } from '@/i18n/locale-path';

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

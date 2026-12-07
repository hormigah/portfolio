import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, hasLocale, locales, type Locale } from '@/i18n/config';

/** Elige el idioma a partir de Accept-Language (p. ej. "es-CO,es;q=0.9,en;q=0.8"). */
function preferredLocale(request: NextRequest): Locale {
  const header = request.headers.get('accept-language') ?? '';
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=');
      return { base: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  return (ranked.find((r) => hasLocale(r.base))?.base as Locale | undefined) ?? defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasPrefix = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasPrefix) return;

  request.nextUrl.pathname = `/${preferredLocale(request)}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Ignora internos de Next, la API y cualquier archivo con extensión (favicon, imágenes…).
  matcher: ['/((?!_next|api/|.*\\..*).*)'],
};

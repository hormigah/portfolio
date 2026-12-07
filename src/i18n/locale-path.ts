import type { Locale } from './config';

/** Cambia de idioma conservando la página actual (/es/projects/x → /en/projects/x). */
export function swapLocale(pathname: string, to: Locale) {
  return pathname.replace(/^\/[^/]+/, `/${to}`);
}

export const locales = ['es', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Texto con una versión por idioma. */
export type Localized<T = string> = Record<Locale, T>;

export const pick = <T>(value: Localized<T>, lang: Locale): T => value[lang];

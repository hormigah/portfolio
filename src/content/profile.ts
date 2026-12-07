import type { Localized } from '@/i18n/config';

export const profile = {
  name: 'Wilder Villarraga',
  fullName: 'Wilder Javier Villarraga Valbuena',
  handle: 'hormigah',
  role: {
    es: 'Desarrollador full stack y líder técnico',
    en: 'Full stack developer & technical leader',
  } satisfies Localized,
  location: 'Bogotá, Colombia',
  timezone: 'GMT-5',
  email: 'hormigah@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/hormigah/',
    github: 'https://github.com/hormigah',
  },
  /** Año de referencia para calcular "años de experiencia". */
  asOfYear: 2026,
} as const;

/** Redes en el orden en que se muestran, con la URL corta para texto impreso. */
export const socialLinks = [
  { id: 'linkedin', label: 'LinkedIn', url: profile.links.linkedin },
  { id: 'github', label: 'GitHub', url: profile.links.github },
].map((link) => ({
  ...link,
  display: link.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
}));

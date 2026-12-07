import type { Localized } from "@/i18n/config";

export const profile = {
  name: "Wilder Villarraga",
  fullName: "Wilder Javier Villarraga Valbuena",
  handle: "hormigah",
  role: {
    es: "Desarrollador full stack y líder técnico",
    en: "Full stack developer & technical leader",
  } satisfies Localized,
  location: "Bogotá, Colombia",
  timezone: "GMT-5",
  email: "hormigah@gmail.com",
  /** Completar cuando estén listos; los enlaces vacíos no se muestran. */
  links: {
    linkedin: "",
    github: "",
  },
  /** Año de referencia para calcular "años de experiencia". */
  asOfYear: 2026,
} as const;

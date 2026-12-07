import type { Locale } from "./config";

const es = {
  meta: {
    title: "Wilder Villarraga · Desarrollador full stack",
    description:
      "Desarrollador full stack y líder técnico en Bogotá. Más de una década construyendo con React, Next.js y Drupal, contada como un historial de git.",
  },
  nav: {
    history: "Historial",
    stack: "Stack",
    contact: "Contacto",
    switchLang: "English",
    switchLangLabel: "Ver el sitio en inglés",
    themeLabel: "Cambiar entre modo claro y oscuro",
    skip: "Saltar al contenido",
  },
  hero: {
    command: 'git log --author="Wilder Villarraga"',
    lead:
      "Construyo sitios y aplicaciones web de punta a punta: desde el módulo de Drupal y la API hasta la interfaz en React y Next.js. Hoy también diseño la arquitectura y lidero los equipos que la construyen.",
    cta: "Recorrer el historial",
    ctaSecondary: "Escribirme",
    facts: (f: Facts) => [
      `${f.roles} roles en ${f.companies} empresas`,
      `Drupal desde ${f.drupalSince}`,
      `React desde ${f.reactSince}`,
    ],
  },
  history: {
    title: "Historial",
    intro:
      "Cada empresa es una rama que sale de main y vuelve a ella. Los proyectos son commits. Filtra por tecnología desde cualquier etiqueta.",
    views: { companies: "Por empresa", projects: "Por proyecto" },
    viewsLabel: "Organizar el historial",
    head: "¿El siguiente commit?",
    headCta: "Hablemos",
    merge: (branch: string) => `Merge branch '${branch}' into main`,
    filtering: (tech: string, count: number) =>
      `${tech} aparece en ${count} ${count === 1 ? "commit" : "commits"}`,
    clearFilter: "Quitar filtro",
    filterBy: (tech: string) => `Filtrar el historial por ${tech}`,
    visit: "Visitar sitio",
  },
  stack: {
    title: "Stack",
    intro:
      "Los años salen del historial, no de una barra de porcentaje. Toca una tecnología para ver dónde la usé.",
    since: (year: number) => `desde ${year}`,
    years: (n: number) => `${n} ${n === 1 ? "año" : "años"}`,
    levels: { advanced: "Avanzado", intermediate: "Intermedio", basic: "Básico" },
  },
  contact: {
    title: "¿El siguiente commit?",
    command: "git checkout -b tu-proyecto",
    body:
      "Si buscas a alguien que entienda el proyecto completo, del CMS a la interfaz y del requerimiento a la arquitectura, escríbeme.",
    email: "Escribir un correo",
    copy: "Copiar correo",
    copied: "Correo copiado",
    location: "Bogotá, Colombia · GMT-5",
  },
  footer: "Hecho con Next.js por una hormiga muy trabajadora.",
};

export type Dictionary = typeof es;

type Facts = {
  roles: number;
  companies: number;
  drupalSince?: number;
  reactSince?: number;
};

const en: Dictionary = {
  meta: {
    title: "Wilder Villarraga · Full stack developer",
    description:
      "Full stack developer and technical leader based in Bogotá. Over a decade building with React, Next.js and Drupal, told as a git history.",
  },
  nav: {
    history: "History",
    stack: "Stack",
    contact: "Contact",
    switchLang: "Español",
    switchLangLabel: "View the site in Spanish",
    themeLabel: "Switch between light and dark mode",
    skip: "Skip to content",
  },
  hero: {
    command: 'git log --author="Wilder Villarraga"',
    lead:
      "I build websites and web apps end to end: from the Drupal module and the API to the React and Next.js interface. These days I also design the architecture and lead the teams that build it.",
    cta: "Walk the history",
    ctaSecondary: "Email me",
    facts: (f) => [
      `${f.roles} roles at ${f.companies} companies`,
      `Drupal since ${f.drupalSince}`,
      `React since ${f.reactSince}`,
    ],
  },
  history: {
    title: "History",
    intro:
      "Each company is a branch that leaves main and merges back. Projects are commits. Filter by technology from any tag.",
    views: { companies: "By company", projects: "By project" },
    viewsLabel: "Arrange the history",
    head: "The next commit?",
    headCta: "Let's talk",
    merge: (branch) => `Merge branch '${branch}' into main`,
    filtering: (tech, count) => `${tech} shows up in ${count} ${count === 1 ? "commit" : "commits"}`,
    clearFilter: "Clear filter",
    filterBy: (tech) => `Filter the history by ${tech}`,
    visit: "Visit site",
  },
  stack: {
    title: "Stack",
    intro:
      "The years come from the history, not from a percentage bar. Tap a technology to see where I used it.",
    since: (year) => `since ${year}`,
    years: (n) => `${n} ${n === 1 ? "yr" : "yrs"}`,
    levels: { advanced: "Advanced", intermediate: "Intermediate", basic: "Basic" },
  },
  contact: {
    title: "The next commit?",
    command: "git checkout -b your-project",
    body:
      "If you need someone who understands the whole project, from CMS to interface and from requirement to architecture, get in touch.",
    email: "Send an email",
    copy: "Copy email",
    copied: "Email copied",
    location: "Bogotá, Colombia · GMT-5",
  },
  footer: "Built with Next.js by a very hard-working ant.",
};

const dictionaries: Record<Locale, Dictionary> = { es, en };

export const getDictionary = (lang: Locale) => dictionaries[lang];

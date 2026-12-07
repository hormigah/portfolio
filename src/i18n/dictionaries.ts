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
  project: {
    back: "Volver al historial",
    visit: "Visitar sitio",
    role: "Rol",
    company: "Empresa",
    period: "Periodo",
    stack: "Stack",
    challenge: "El reto",
    architecture: "Arquitectura",
    contributions: "Qué hice",
    inRole: (title: string, company: string) => `En este rol: ${title} en ${company}`,
    results: "Resultados",
    newer: "Más reciente",
    older: "Más antiguo",
    viewCase: "Ver caso",
    pagerLabel: "Otros proyectos",
    filterHint: (tech: string) => `Ver en el historial dónde usé ${tech}`,
    metaTitle: (name: string) => `${name} · Wilder Villarraga`,
  },
  palette: {
    open: "Buscar o saltar a…",
    label: "Paleta de comandos",
    placeholder: "Busca una sección, un proyecto o una tecnología…",
    empty: (q: string) =>
      `Nada coincide con «${q}». Prueba con un proyecto, una tecnología o una sección.`,
    groups: {
      navigate: "Ir a",
      projects: "Proyectos",
      filter: "Filtrar el historial",
      actions: "Acciones",
    },
    home: "Inicio",
    filterBy: (tech: string) => `Filtrar por ${tech}`,
    theme: "Cambiar entre modo claro y oscuro",
    lang: "Ver el sitio en inglés",
    copyEmail: "Copiar correo",
    emailCopied: "Correo copiado",
    writeEmail: "Escribir un correo",
    downloadCv: "Descargar CV (PDF)",
    hint: "↑ ↓ para moverte · Enter para elegir · Esc para cerrar",
  },
  cv: {
    download: "Descargar CV",
    downloadLabel: "Descargar la hoja de vida en PDF",
    experience: "Experiencia",
    education: "Educación",
    skills: "Stack",
    projects: "Proyectos",
    since: (year: number) => `desde ${year}`,
    footer: "Generado a partir del historial de hormigah",
    page: (n: number, total: number) => `${n} / ${total}`,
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
  project: {
    back: "Back to history",
    visit: "Visit site",
    role: "Role",
    company: "Company",
    period: "Period",
    stack: "Stack",
    challenge: "The challenge",
    architecture: "Architecture",
    contributions: "What I did",
    inRole: (title, company) => `In this role: ${title} at ${company}`,
    results: "Results",
    newer: "Newer",
    older: "Older",
    viewCase: "View case",
    pagerLabel: "More projects",
    filterHint: (tech) => `See where I used ${tech} in the history`,
    metaTitle: (name) => `${name} · Wilder Villarraga`,
  },
  palette: {
    open: "Search or jump to…",
    label: "Command palette",
    placeholder: "Search a section, a project or a technology…",
    empty: (q) => `Nothing matches “${q}”. Try a project, a technology or a section.`,
    groups: {
      navigate: "Go to",
      projects: "Projects",
      filter: "Filter the history",
      actions: "Actions",
    },
    home: "Home",
    filterBy: (tech) => `Filter by ${tech}`,
    theme: "Switch between light and dark mode",
    lang: "View the site in Spanish",
    copyEmail: "Copy email",
    emailCopied: "Email copied",
    writeEmail: "Send an email",
    downloadCv: "Download CV (PDF)",
    hint: "↑ ↓ to move · Enter to choose · Esc to close",
  },
  cv: {
    download: "Download CV",
    downloadLabel: "Download the résumé as a PDF",
    experience: "Experience",
    education: "Education",
    skills: "Stack",
    projects: "Projects",
    since: (year) => `since ${year}`,
    footer: "Generated from hormigah's history",
    page: (n, total) => `${n} / ${total}`,
  },
  footer: "Built with Next.js by a very hard-working ant.",
};

const dictionaries: Record<Locale, Dictionary> = { es, en };

export const getDictionary = (lang: Locale) => dictionaries[lang];

import type { Localized } from '@/i18n/config';

export type TechCategory = 'frontend' | 'backend' | 'cms' | 'tooling';

/** Nivel declarado en la hoja de vida. */
export type TechLevel = 'advanced' | 'intermediate' | 'basic';

export type Tech = {
  label: string;
  category: TechCategory;
  level?: TechLevel;
};

export const tech = {
  react: { label: 'React', category: 'frontend', level: 'advanced' },
  nextjs: { label: 'Next.js', category: 'frontend', level: 'advanced' },
  solidjs: { label: 'SolidJS', category: 'frontend' },
  angular: { label: 'Angular', category: 'frontend' },
  javascript: { label: 'JavaScript', category: 'frontend', level: 'advanced' },
  css: { label: 'CSS', category: 'frontend', level: 'advanced' },
  sass: { label: 'Sass', category: 'frontend', level: 'advanced' },
  tailwind: { label: 'Tailwind', category: 'frontend' },
  mui: { label: 'MUI', category: 'frontend' },
  jest: { label: 'Jest + RTL', category: 'frontend' },
  typescript: { label: 'TypeScript', category: 'frontend' },

  nestjs: { label: 'NestJS', category: 'backend' },
  nodejs: { label: 'Node.js', category: 'backend' },
  graphql: { label: 'GraphQL', category: 'backend' },
  php: { label: 'PHP', category: 'backend', level: 'advanced' },
  sql: { label: 'SQL', category: 'backend', level: 'advanced' },
  restapi: { label: 'REST APIs', category: 'backend' },

  drupal: { label: 'Drupal', category: 'cms', level: 'advanced' },
  twig: { label: 'Twig', category: 'cms', level: 'advanced' },
  wordpress: { label: 'WordPress', category: 'cms', level: 'intermediate' },
  timber: { label: 'Timber', category: 'cms' },
  strapi: { label: 'Strapi', category: 'cms' },
  akamai: { label: 'Akamai', category: 'cms' },

  docker: { label: 'Docker', category: 'tooling', level: 'intermediate' },
  aws: { label: 'AWS', category: 'tooling', level: 'basic' },
  git: { label: 'Git', category: 'tooling', level: 'advanced' },
  jira: { label: 'Jira', category: 'tooling', level: 'advanced' },
  figma: { label: 'Figma', category: 'tooling' },
} as const satisfies Record<string, Tech>;

export type TechId = keyof typeof tech;

export const techCategories: { id: TechCategory; label: Localized }[] = [
  { id: 'frontend', label: { es: 'Frontend', en: 'Frontend' } },
  { id: 'backend', label: { es: 'Backend y APIs', en: 'Backend & APIs' } },
  { id: 'cms', label: { es: 'CMS y rendimiento', en: 'CMS & performance' } },
  { id: 'tooling', label: { es: 'Infraestructura y equipo', en: 'Infrastructure & team' } },
];

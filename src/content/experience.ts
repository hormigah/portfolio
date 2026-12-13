import type { Localized } from '@/i18n/config';
import type { TechId } from './tech';

/** Fecha en formato "YYYY-MM". */
export type YearMonth = `${number}-${string}`;

export type Company = {
  /** Se muestra como nombre de rama en el git graph. */
  branch: string;
  name: string;
  city: string;
  /** Carril del git graph (1–5). El 0 es la rama main. */
  lane: 1 | 2 | 3 | 4 | 5;
};

/** Una pieza del diagrama de arquitectura (se dibuja como un flujo lineal). */
export type ArchitectureStep = {
  label: string | Localized;
  note: Localized;
  /** Cómo se conecta con el paso siguiente, p. ej. "API REST". */
  via?: Localized;
};

/** Una pieza de un sistema con varias aplicaciones. */
export type SystemPart = { label: Localized; note: Localized };

/**
 * Vista de alto nivel de un sistema: un núcleo y las piezas que lo componen.
 * Se nombran por su función, nunca por la tecnología o el proveedor que hay
 * detrás, para no exponer la infraestructura del cliente.
 */
export type SystemMap = { core: SystemPart; parts: SystemPart[] };

/**
 * Imagen o video de la galería. Los archivos van en `public/projects/<id>/`,
 * ya optimizados (WebP; el video en WebM con póster): se sirven tal cual.
 */
export type Media =
  | {
      kind: 'image';
      src: string;
      /** Versión reducida para la cuadrícula; si falta, se usa `src`. */
      thumb?: string;
      width: number;
      height: number;
      alt: Localized;
      caption: Localized;
    }
  | {
      kind: 'video';
      src: string;
      poster: string;
      width: number;
      height: number;
      alt: Localized;
      caption: Localized;
    };

/**
 * Caso de estudio. Todos los campos son opcionales: las secciones sin datos
 * no se muestran. Completa `challenge` y `results` con lo que puedas contar
 * (cifras de tráfico, tiempos de carga, tamaño del equipo…).
 */
export type CaseStudy = {
  /** Rol dentro del proyecto, si dice más que el cargo del puesto. */
  role?: Localized;
  challenge?: Localized;
  /** Flujo lineal entre piezas. Para sistemas con varias aplicaciones, `system`. */
  architecture?: ArchitectureStep[];
  system?: SystemMap;
  contributions?: Localized<string[]>;
  results?: Localized<string[]>;
  /** La primera imagen es la portada del proyecto en el inicio. */
  gallery?: Media[];
};

export type Project = {
  /** También es el slug de la página del caso: /[lang]/projects/[id]. */
  id: string;
  name: string;
  url?: string;
  summary: Localized;
  tech: TechId[];
  caseStudy?: CaseStudy;
};

export type Role = {
  id: string;
  company: CompanyId;
  title: Localized;
  start: YearMonth;
  end: YearMonth;
  summary: Localized;
  highlights: Localized<string[]>;
  tech: TechId[];
  projects: Project[];
};

export type Milestone = {
  id: string;
  /** Etiqueta estilo git tag, p. ej. "v2018". */
  tag: string;
  date: YearMonth;
  title: Localized;
  place: string;
};

export const companies = {
  nivelics: { branch: 'nivelics', name: 'Nivelics', city: 'Bogotá', lane: 1 },
  globant: { branch: 'globant', name: 'Globant', city: 'Bogotá', lane: 2 },
  tecnoMakers: { branch: 'tecno-makers', name: 'Tecno-Makers', city: 'Bogotá', lane: 3 },
  eci: {
    branch: 'el-corte-ingles',
    name: 'Informática El Corte Inglés',
    city: 'Bogotá',
    lane: 4,
  },
  tecnocom: { branch: 'tecnocom', name: 'Tecnocom', city: 'Bogotá', lane: 5 },
} as const satisfies Record<string, Company>;

export type CompanyId = keyof typeof companies;

/** Roles en orden cronológico inverso, como en la hoja de vida. */
export const roles: Role[] = [
  {
    id: 'nivelics-tech-lead',
    company: 'nivelics',
    title: { es: 'Líder técnico', en: 'Technical Leader' },
    start: '2025-07',
    end: '2026-02',
    summary: {
      es: 'Diseño de soluciones a partir de requerimientos funcionales y no funcionales, y dirección técnica de equipos.',
      en: 'Solution design from functional and non-functional requirements, and technical direction of teams.',
    },
    highlights: {
      es: [
        'Definí la arquitectura técnica de cada solución a partir de los requerimientos del negocio.',
        'Lideré equipos de desarrollo con responsabilidad sobre las decisiones técnicas.',
        'Construí sitios con React, Next.js y NestJS.',
      ],
      en: [
        'Defined the technical architecture of each solution from business requirements.',
        'Led development teams, owning the technical decisions.',
        'Built websites with React, Next.js and NestJS.',
      ],
    },
    tech: [
      'react',
      'nextjs',
      'solidjs',
      'nestjs',
      'drupal',
      'tailwind',
      'mui',
      'figma',
      'docker',
      'aws',
      'jira',
      'git',
    ],
    projects: [
      {
        id: 'cambio',
        name: 'Cambio',
        url: 'https://cambiocolombia.com/',
        summary: {
          es: 'Nueva plataforma del medio digital Cambio: sitio de noticias, cuentas de usuario, suscripciones con muro de pago, gestión de contenido, CRM y newsletters, migrada desde Django.',
          en: 'New platform for the digital news outlet Cambio: news site, user accounts, paywalled subscriptions, content management, CRM and newsletters, migrated from Django.',
        },
        tech: ['nextjs', 'react', 'typescript', 'tailwind', 'nodejs', 'strapi', 'graphql', 'aws'],
        caseStudy: {
          role: {
            es: 'Líder técnico: arquitectura y desarrollo',
            en: 'Technical lead: architecture and development',
          },
          challenge: {
            es: 'Reemplazar la plataforma en Django de un medio de noticias por una arquitectura nueva, conservando su archivo de contenido, y sumar en el camino cuentas de usuario, suscripciones de pago, CRM y newsletters.',
            en: "Replace a news outlet's Django platform with a new architecture while keeping its content archive, adding user accounts, paid subscriptions, CRM and newsletters along the way.",
          },
          system: {
            core: {
              label: { es: 'Sitio público', en: 'Public site' },
              note: {
                es: 'Portada, secciones, artículos y búsqueda',
                en: 'Home page, sections, articles and search',
              },
            },
            parts: [
              {
                label: { es: 'Gestión de contenido', en: 'Content management' },
                note: {
                  es: 'La redacción publica y organiza las notas',
                  en: 'The newsroom publishes and organizes stories',
                },
              },
              {
                label: { es: 'Cuentas de usuario', en: 'User accounts' },
                note: {
                  es: 'Registro, inicio de sesión y perfil del lector',
                  en: 'Sign-up, sign-in and reader profile',
                },
              },
              {
                label: { es: 'Muro de pago', en: 'Paywall' },
                note: {
                  es: 'Planes, suscripciones y acceso al contenido exclusivo',
                  en: 'Plans, subscriptions and access to exclusive content',
                },
              },
              {
                label: { es: 'CRM', en: 'CRM' },
                note: {
                  es: 'Relación con lectores y suscriptores',
                  en: 'Relationship with readers and subscribers',
                },
              },
              {
                label: { es: 'Newsletters', en: 'Newsletters' },
                note: {
                  es: 'Boletines por correo para los lectores',
                  en: 'Email newsletters for readers',
                },
              },
            ],
          },
          contributions: {
            es: [
              'Diseñé la arquitectura propuesta para la nueva plataforma y participé en las decisiones de arquitectura con el equipo.',
              'Lideré el equipo de desarrollo durante la migración desde Django.',
              'Participé en el desarrollo de cada aplicación: el sitio público, el sistema de usuarios, el CMS, la integración con el CRM, los newsletters y el muro de pago.',
            ],
            en: [
              'Designed the proposed architecture for the new platform and took part in architecture decisions with the team.',
              'Led the development team through the migration from Django.',
              'Took part in building every application: the public site, the user system, the CMS, the CRM integration, the newsletters and the paywall.',
            ],
          },
          gallery: [
            {
              kind: 'image',
              src: '/projects/cambio/portada.webp',
              thumb: '/projects/cambio/portada-sm.webp',
              width: 1600,
              height: 1000,
              alt: {
                es: 'Portada de Cambio en escritorio: menú de secciones, carrusel «Al día» y la nota principal.',
                en: 'Cambio home page on desktop: section menu, the “Al día” carousel and the lead story.',
              },
              caption: { es: 'Portada', en: 'Home page' },
            },
            {
              kind: 'video',
              src: '/projects/cambio/recorrido.webm',
              poster: '/projects/cambio/recorrido-poster.webp',
              width: 1280,
              height: 800,
              alt: {
                es: 'Recorrido por el sitio: la portada, un artículo y los planes de suscripción.',
                en: 'A walk through the site: the home page, an article and the subscription plans.',
              },
              caption: { es: 'Recorrido por el sitio', en: 'Site walkthrough' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/seccion.webp',
              thumb: '/projects/cambio/seccion-sm.webp',
              width: 1600,
              height: 1000,
              alt: {
                es: 'Página de la sección Cultura, con su nota destacada y una invitación a registrarse.',
                en: 'The Culture section page, with its featured story and an invitation to sign up.',
              },
              caption: { es: 'Sección', en: 'Section' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/articulo.webp',
              thumb: '/projects/cambio/articulo-sm.webp',
              width: 1600,
              height: 1000,
              alt: {
                es: 'Encabezado de un artículo con la imagen a todo el ancho y el título sobre ella.',
                en: 'An article header with a full-width image and the headline over it.',
              },
              caption: { es: 'Artículo', en: 'Article' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/lectura.webp',
              thumb: '/projects/cambio/lectura-sm.webp',
              width: 1600,
              height: 1000,
              alt: {
                es: 'Cuerpo de un artículo con el aviso de que se pueden leer tres artículos gratis al registrarse.',
                en: 'An article body with a note that readers get three free articles after signing up.',
              },
              caption: { es: 'Lectura y registro', en: 'Reading and sign-up' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/suscripcion.webp',
              thumb: '/projects/cambio/suscripcion-sm.webp',
              width: 1600,
              height: 1000,
              alt: {
                es: 'Página de suscripción con los planes mensual, anual y de 24 meses.',
                en: 'Subscription page with the monthly, yearly and 24-month plans.',
              },
              caption: { es: 'Muro de pago: planes', en: 'Paywall: plans' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/registro.webp',
              thumb: '/projects/cambio/registro-sm.webp',
              width: 1600,
              height: 1000,
              alt: {
                es: 'Formulario de registro gratuito de lectores.',
                en: 'Free reader sign-up form.',
              },
              caption: { es: 'Registro de usuarios', en: 'User sign-up' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/movil-portada.webp',
              width: 780,
              height: 1688,
              alt: {
                es: 'Portada de Cambio en un teléfono.',
                en: 'Cambio home page on a phone.',
              },
              caption: { es: 'Portada en móvil', en: 'Home page on mobile' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/movil-articulo.webp',
              width: 780,
              height: 1688,
              alt: {
                es: 'Un artículo de Cambio en un teléfono.',
                en: 'A Cambio article on a phone.',
              },
              caption: { es: 'Artículo en móvil', en: 'Article on mobile' },
            },
            {
              kind: 'image',
              src: '/projects/cambio/movil-suscripcion.webp',
              width: 780,
              height: 1688,
              alt: {
                es: 'Planes de suscripción en un teléfono.',
                en: 'Subscription plans on a phone.',
              },
              caption: { es: 'Planes en móvil', en: 'Plans on mobile' },
            },
          ],
        },
      },
    ],
  },
  {
    id: 'globant-dev',
    company: 'globant',
    title: { es: 'Desarrollador Drupal / React Sr', en: 'Drupal / React Developer Sr' },
    start: '2020-07',
    end: '2025-06',
    summary: {
      es: 'Componentes reutilizables en React, módulos de Drupal y temas y plugins de WordPress para sitios de alto tráfico.',
      en: 'Reusable React components, Drupal modules, and WordPress themes and plugins for high-traffic sites.',
    },
    highlights: {
      es: [
        'Creé componentes de interfaz reutilizables y mantenibles en React.',
        'Integré APIs REST para mostrar contenido dinámico con el estado de React.',
        'Escribí pruebas con Jest y React Testing Library.',
        'Desarrollé plugins de WordPress para adaptar las respuestas de su API REST y un tema a medida con Timber.',
        'Desarrollé módulos personalizados de Drupal.',
        'Participé en revisiones de código para mantener la calidad y las buenas prácticas.',
      ],
      en: [
        'Built reusable, maintainable UI components in React.',
        'Integrated REST APIs to render dynamic content through React state.',
        'Wrote tests with Jest and React Testing Library.',
        'Built WordPress plugins to reshape its REST API responses, plus a custom theme with Timber.',
        'Developed custom Drupal modules.',
        'Took part in code reviews to keep quality and best practices.',
      ],
    },
    tech: [
      'react',
      'nextjs',
      'javascript',
      'drupal',
      'php',
      'wordpress',
      'timber',
      'mui',
      'jest',
      'restapi',
      'figma',
      'docker',
      'aws',
      'jira',
      'git',
    ],
    projects: [
      {
        id: 'augoor',
        name: 'Augoor',
        summary: {
          es: 'Plataforma de inteligencia de código con IA.',
          en: 'AI-powered code intelligence platform.',
        },
        // TODO: confirmar el stack del proyecto (la hoja de vida no lo detalla).
        tech: [],
      },
      {
        id: 'plateapr',
        name: 'plateapr.com',
        url: 'http://plateapr.com',
        summary: {
          es: 'Sitio de alto tráfico en WordPress, con tema a medida en Timber y plugins para su API REST.',
          en: 'High-traffic WordPress site with a custom Timber theme and plugins for its REST API.',
        },
        tech: ['wordpress', 'timber', 'php', 'restapi'],
        caseStudy: {
          architecture: [
            {
              label: 'WordPress',
              note: { es: 'Contenido y plugins a medida', en: 'Content and custom plugins' },
              via: { es: 'plantillas Twig', en: 'Twig templates' },
            },
            {
              label: 'Timber',
              note: { es: 'Tema a medida', en: 'Custom theme' },
              via: { es: 'HTML', en: 'HTML' },
            },
            {
              label: { es: 'Visitantes', en: 'Visitors' },
              note: { es: 'Sitio de alto tráfico', en: 'High-traffic site' },
            },
          ],
        },
      },
      {
        id: 'mapa-plateapr',
        name: 'mapa.plateapr.com',
        url: 'https://mapa.plateapr.com/places',
        summary: {
          es: 'Mapa de lugares con contenido dinámico: Next.js 14 en el frontend y WordPress como CMS headless.',
          en: 'Places map with dynamic content: Next.js 14 on the front end and WordPress as a headless CMS.',
        },
        tech: ['nextjs', 'react', 'wordpress', 'restapi'],
        caseStudy: {
          architecture: [
            {
              label: 'WordPress',
              note: { es: 'CMS headless', en: 'Headless CMS' },
              via: { es: 'API REST', en: 'REST API' },
            },
            {
              label: 'Next.js 14',
              note: { es: 'Frontend del mapa de lugares', en: 'Places map front end' },
              via: { es: 'HTML + JS', en: 'HTML + JS' },
            },
            {
              label: { es: 'Navegador', en: 'Browser' },
              note: { es: 'Contenido dinámico', en: 'Dynamic content' },
            },
          ],
        },
      },
    ],
  },
  {
    id: 'nivelics-architect',
    company: 'nivelics',
    title: { es: 'Arquitecto de aplicaciones', en: 'Applications Architect' },
    start: '2019-05',
    end: '2020-07',
    summary: {
      es: 'Arquitectura y liderazgo técnico de sitios con Angular, WordPress y Drupal, e integración con sistemas core.',
      en: 'Architecture and technical leadership for Angular, WordPress and Drupal sites, plus core-system integration.',
    },
    highlights: {
      es: [
        'Diseñé soluciones técnicas a partir de requerimientos funcionales y no funcionales.',
        'Creé una API REST que recibe formularios del frontend, los adapta y los envía a los sistemas core.',
        'Optimicé la caché de Drupal (página, bloque y entidad) integrándola con Akamai.',
      ],
      en: [
        'Designed technical solutions from functional and non-functional requirements.',
        'Built a REST API that takes front-end form data, adapts it and forwards it to core systems.',
        'Tuned Drupal caching (page, block and entity) integrated with Akamai.',
      ],
    },
    tech: [
      'drupal',
      'php',
      'wordpress',
      'angular',
      'nextjs',
      'sql',
      'restapi',
      'akamai',
      'aws',
      'jira',
      'git',
    ],
    projects: [
      {
        id: 'seguros-bolivar',
        name: 'segurosbolivar.com',
        url: 'https://www.segurosbolivar.com',
        summary: {
          es: 'Contenido dinámico con Angular y WordPress.',
          en: 'Dynamic content built with Angular and WordPress.',
        },
        tech: ['angular', 'wordpress'],
        caseStudy: {
          architecture: [
            {
              label: 'WordPress',
              note: { es: 'Gestión de contenido', en: 'Content management' },
              via: { es: 'contenido', en: 'content' },
            },
            {
              label: 'Angular',
              note: { es: 'Frontend con contenido dinámico', en: 'Front end with dynamic content' },
            },
          ],
        },
      },
      {
        id: 'cambio-colombia',
        name: 'cambiocolombia.com',
        url: 'http://cambiocolombia.com',
        summary: {
          es: 'Sitio de alto tráfico.',
          en: 'High-traffic website.',
        },
        // TODO: confirmar el stack del proyecto (la hoja de vida no lo detalla).
        tech: [],
      },
      {
        id: 'axioma',
        name: 'axiomab2b.com',
        url: 'http://axiomab2b.com',
        summary: {
          es: 'Multisitio en Drupal.',
          en: 'Drupal multisite.',
        },
        tech: ['drupal', 'php'],
        caseStudy: {
          architecture: [
            {
              label: { es: 'Un código Drupal', en: 'One Drupal codebase' },
              note: { es: 'Módulos y configuración compartidos', en: 'Shared modules and config' },
              via: { es: 'multisitio', en: 'multisite' },
            },
            {
              label: { es: 'Varios sitios', en: 'Several sites' },
              note: { es: 'Cada uno con su propio contenido', en: 'Each with its own content' },
            },
          ],
        },
      },
    ],
  },
  {
    id: 'tecno-makers-dev',
    company: 'tecnoMakers',
    title: { es: 'Desarrollador de software', en: 'Software Developer' },
    start: '2018-09',
    end: '2019-04',
    summary: {
      es: 'Drupal como backend de contenido para aplicaciones frontend en React.',
      en: 'Drupal as the content backend for React front-end applications.',
    },
    highlights: {
      es: [
        'Instalé y configuré Drupal: módulos, permisos y flujos de contenido.',
        'Construí APIs REST para exponer contenido a aplicaciones frontend.',
        'Optimicé la caché de Drupal (página, bloque y entidad).',
        'Desarrollé módulos personalizados para una arquitectura escalable.',
      ],
      en: [
        'Installed and configured Drupal: modules, permissions and content workflows.',
        'Built REST APIs to expose content to front-end applications.',
        'Tuned Drupal caching (page, block and entity).',
        'Developed custom modules for a scalable architecture.',
      ],
    },
    tech: ['drupal', 'php', 'react', 'restapi', 'figma', 'jira', 'git'],
    projects: [],
  },
  {
    id: 'eci-architect',
    company: 'eci',
    title: { es: 'Arquitecto de aplicaciones', en: 'Applications Architect' },
    start: '2017-08',
    end: '2018-09',
    summary: {
      es: 'Arquitectura de sistemas y dirección técnica de equipos durante todo el ciclo de vida de los proyectos.',
      en: 'System architecture and technical direction of teams across the whole project life cycle.',
    },
    highlights: {
      es: [
        'Diseñé la arquitectura de sistemas a partir de requerimientos funcionales y no funcionales.',
        'Dirigí equipos técnicos durante todo el ciclo de vida de los proyectos.',
        'Alineé las decisiones técnicas con los objetivos del negocio.',
      ],
      en: [
        'Designed system architecture from functional and non-functional requirements.',
        'Led technical teams through the whole project life cycle.',
        'Aligned technical decisions with business goals.',
      ],
    },
    tech: ['drupal', 'twig', 'php', 'jira', 'git'],
    projects: [],
  },
  {
    id: 'tecnocom-dev',
    company: 'tecnocom',
    title: { es: 'Desarrollador Drupal Sr', en: 'Drupal Developer Sr' },
    start: '2016-06',
    end: '2017-08',
    summary: {
      es: 'Módulos de Drupal a medida y diseño responsive con Drupal y WordPress.',
      en: 'Custom Drupal modules and responsive design with Drupal and WordPress.',
    },
    highlights: {
      es: [
        'Desarrollé módulos de Drupal según los requerimientos de cada proyecto.',
        'Implementé diseño responsive para una buena experiencia en todos los dispositivos.',
        'Levanté y analicé requerimientos con los interesados del negocio.',
      ],
      en: [
        "Developed Drupal modules for each project's requirements.",
        'Implemented responsive design for a solid experience on every device.',
        'Gathered and analyzed requirements with business stakeholders.',
      ],
    },
    tech: ['drupal', 'php', 'wordpress', 'css', 'sass', 'javascript', 'jira', 'git'],
    projects: [],
  },
  {
    id: 'nivelics-drupal',
    company: 'nivelics',
    title: { es: 'Desarrollador Drupal Sr', en: 'Drupal Developer Sr' },
    start: '2013-03',
    end: '2016-06',
    summary: {
      es: 'Módulos de Drupal y optimización de caché para sitios escalables.',
      en: 'Drupal modules and cache tuning for scalable sites.',
    },
    highlights: {
      es: [
        'Optimicé la caché de Drupal (página, bloque y entidad).',
        'Desarrollé módulos personalizados para extender Drupal.',
      ],
      en: [
        'Tuned Drupal caching (page, block and entity).',
        'Developed custom modules to extend Drupal.',
      ],
    },
    tech: ['drupal', 'php', 'sql', 'javascript', 'css', 'jira', 'git'],
    projects: [],
  },
];

export const milestones: Milestone[] = [
  {
    id: 'javeriana',
    tag: 'v2018',
    date: '2018-12',
    title: {
      es: 'Especialización en Arquitectura de Software Empresarial',
      en: 'Specialization in Enterprise Software Architecture',
    },
    place: 'Pontificia Universidad Javeriana',
  },
  {
    id: 'garavito',
    tag: 'v2007',
    date: '2007-12',
    title: { es: 'Ingeniería Electrónica', en: 'Electronic Engineering' },
    place: 'Escuela Colombiana de Ingeniería Julio Garavito',
  },
];

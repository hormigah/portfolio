import {
  companies,
  milestones,
  roles,
  type Media,
  type Role,
  type SystemPart,
  type YearMonth,
} from '@/content/experience';
import { profile } from '@/content/profile';
import {
  tech,
  techCategories,
  type TechCategory,
  type TechId,
  type TechLevel,
} from '@/content/tech';
import { pick, type Locale, type Localized } from '@/i18n/config';

/* ------------------------------------------------------------------ */
/* Tipos que viajan al cliente (todo serializable y ya traducido)      */
/* ------------------------------------------------------------------ */

export type View = 'companies' | 'projects';

/** Dónde empieza o termina un tramo vertical dentro de una fila. */
export type Anchor = 'top' | 'node' | 'curve' | 'bottom';

export type Segment = { lane: number; from: Anchor; to: Anchor };

/** Curva de branch/merge: sale del nodo y llega a otro carril. */
export type Curve = { fromLane: number; toLane: number; colorLane: number };

export type Graph = { node: number; segments: Segment[]; curve?: Curve };

type RowBase = { id: string; hash: string; graph: Graph; tech: TechId[] };

export type HeadRow = RowBase & { kind: 'head' };

export type MergeRow = RowBase & {
  kind: 'merge';
  branch: string;
  lane: number;
  date: string;
};

export type RoleRow = RowBase & {
  kind: 'role';
  branch: string;
  lane: number;
  company: string;
  title: string;
  period: string;
  duration: string;
  summary: string;
  highlights: string[];
  /** Enlaces a los casos de estudio de este rol. */
  projects: { id: string; name: string }[];
  /** En la vista de proyectos se muestra compacta. */
  compact: boolean;
};

export type BranchRow = RowBase & {
  kind: 'branch';
  branch: string;
  lane: number;
  date: string;
};

export type ProjectRow = RowBase & {
  kind: 'project';
  branch: string;
  lane: number;
  name: string;
  url?: string;
  summary: string;
};

export type TagRow = RowBase & {
  kind: 'tag';
  tag: string;
  title: string;
  place: string;
  year: string;
};

export type Row = HeadRow | MergeRow | RoleRow | ProjectRow | BranchRow | TagRow;

export type SkillGroup = {
  id: TechCategory;
  label: string;
  items: {
    id: TechId;
    label: string;
    level?: TechLevel;
    since: number;
    years: number;
    uses: number;
  }[];
};

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const MONTHS: Record<Locale, string[]> = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const parse = (date: YearMonth) => {
  const [y, m] = date.split('-').map(Number);
  return { y, m };
};

const formatMonth = (date: YearMonth, lang: Locale) => {
  const { y, m } = parse(date);
  return `${MONTHS[lang][m - 1]} ${y}`;
};

const monthsBetween = (start: YearMonth, end: YearMonth) => {
  const a = parse(start);
  const b = parse(end);
  return b.y * 12 + b.m - (a.y * 12 + a.m);
};

const formatDuration = (months: number, lang: Locale) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts: string[] = [];
  if (lang === 'es') {
    if (y) parts.push(`${y} ${y === 1 ? 'año' : 'años'}`);
    if (m) parts.push(`${m} ${m === 1 ? 'mes' : 'meses'}`);
  } else {
    if (y) parts.push(`${y} ${y === 1 ? 'yr' : 'yrs'}`);
    if (m) parts.push(`${m} ${m === 1 ? 'mo' : 'mos'}`);
  }
  return parts.join(' ');
};

/** Hash corto y estable (djb2), con pinta de hash de commit. */
const shortHash = (input: string) => {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
  let h2 = 52711;
  for (let i = input.length - 1; i >= 0; i--) h2 = ((h2 << 5) + h2 + input.charCodeAt(i)) >>> 0;
  return (h.toString(16) + h2.toString(16)).padStart(14, '0').slice(0, 7);
};

/** Clave de orden: más reciente primero. */
const sortKey = (date: YearMonth, priority: number) => {
  const { y, m } = parse(date);
  return (y * 100 + m) * 10 + priority;
};

/* ------------------------------------------------------------------ */
/* Filas del git graph                                                 */
/* ------------------------------------------------------------------ */

type Draft =
  | { key: number; row: Omit<HeadRow, 'graph'> }
  | { key: number; row: Omit<MergeRow, 'graph'>; roleId: string }
  | { key: number; row: Omit<RoleRow, 'graph'>; roleId: string }
  | { key: number; row: Omit<BranchRow, 'graph'>; roleId: string }
  | { key: number; row: Omit<ProjectRow, 'graph'> }
  | { key: number; row: Omit<TagRow, 'graph'> };

const roleDrafts = (role: Role, view: View, lang: Locale): Draft[] => {
  const company = companies[role.company];
  const drafts: Draft[] = [];
  // Orden de arriba hacia abajo: merge → rol → proyectos → checkout -b.
  // Dentro de un mismo mes, el inicio de un rol (prioridad 8) va por encima del
  // cierre del anterior (6), así las ramas no se solapan cuando un trabajo
  // termina el mismo mes en que empieza el siguiente.
  const showProjects = view === 'projects' && role.projects.length > 0;

  drafts.push({
    key: sortKey(role.end, 6),
    roleId: role.id,
    row: {
      kind: 'merge',
      id: `${role.id}-merge`,
      hash: shortHash(`${role.id}-merge`),
      branch: company.branch,
      lane: company.lane,
      date: formatMonth(role.end, lang),
      tech: [],
    },
  });

  drafts.push({
    key: sortKey(role.end, 5.5),
    roleId: role.id,
    row: {
      kind: 'role',
      id: role.id,
      hash: shortHash(role.id),
      branch: company.branch,
      lane: company.lane,
      company: company.name,
      title: pick(role.title, lang),
      period: `${formatMonth(role.start, lang)} — ${formatMonth(role.end, lang)}`,
      duration: formatDuration(monthsBetween(role.start, role.end), lang),
      summary: pick(role.summary, lang),
      highlights: pick(role.highlights, lang),
      projects: role.projects.map((p) => ({ id: p.id, name: p.name })),
      compact: showProjects,
      tech: role.tech,
    },
  });

  if (showProjects) {
    role.projects.forEach((project, index) => {
      drafts.push({
        key: sortKey(role.end, 5) - (index + 1) / 100,
        row: {
          kind: 'project',
          id: project.id,
          hash: shortHash(project.id),
          branch: company.branch,
          lane: company.lane,
          name: project.name,
          url: project.url,
          summary: pick(project.summary, lang),
          tech: project.tech,
        },
      });
    });
  }

  drafts.push({
    key: sortKey(role.start, 8),
    roleId: role.id,
    row: {
      kind: 'branch',
      id: `${role.id}-branch`,
      hash: shortHash(`${role.id}-branch`),
      branch: company.branch,
      lane: company.lane,
      date: formatMonth(role.start, lang),
      tech: [],
    },
  });

  return drafts;
};

export function buildRows(view: View, lang: Locale): Row[] {
  const drafts: Draft[] = [
    {
      key: Number.MAX_SAFE_INTEGER,
      row: { kind: 'head', id: 'head', hash: shortHash('HEAD'), tech: [] },
    },
    ...roles.flatMap((role) => roleDrafts(role, view, lang)),
    ...milestones.map((m): Draft => ({
      key: sortKey(m.date, 7),
      row: {
        kind: 'tag',
        id: m.id,
        hash: shortHash(m.id),
        tag: m.tag,
        title: pick(m.title, lang),
        place: m.place,
        year: String(parse(m.date).y),
        tech: [],
      },
    })),
  ];

  drafts.sort((a, b) => b.key - a.key);

  // Tramos de cada rama: desde su merge (arriba) hasta su inicio (abajo).
  const spans = new Map<string, { lane: number; top: number; bottom: number }>();
  drafts.forEach((draft, index) => {
    if (!('roleId' in draft)) return;
    const span = spans.get(draft.roleId) ?? { lane: 0, top: index, bottom: index };
    span.lane = draft.row.lane;
    span.top = Math.min(span.top, index);
    span.bottom = Math.max(span.bottom, index);
    spans.set(draft.roleId, span);
  });

  const last = drafts.length - 1;

  return drafts.map((draft, index): Row => {
    const row = draft.row;
    const segments: Segment[] = [
      {
        lane: 0,
        from: index === 0 ? 'node' : 'top',
        to: index === last ? 'node' : 'bottom',
      },
    ];

    for (const span of spans.values()) {
      if (index > span.top && index < span.bottom) {
        segments.push({ lane: span.lane, from: 'top', to: 'bottom' });
      } else if (index === span.top) {
        segments.push({ lane: span.lane, from: 'curve', to: 'bottom' });
      } else if (index === span.bottom) {
        segments.push({ lane: span.lane, from: 'top', to: 'node' });
      }
    }

    let graph: Graph;
    switch (row.kind) {
      case 'merge':
        graph = {
          node: 0,
          segments,
          curve: { fromLane: 0, toLane: row.lane, colorLane: row.lane },
        };
        break;
      case 'branch':
        graph = {
          node: row.lane,
          segments,
          curve: { fromLane: row.lane, toLane: 0, colorLane: row.lane },
        };
        break;
      case 'role':
      case 'project':
        graph = { node: row.lane, segments };
        break;
      default:
        graph = { node: 0, segments };
    }

    return { ...row, graph } as Row;
  });
}

/* ------------------------------------------------------------------ */
/* Stack: años calculados desde la experiencia                          */
/* ------------------------------------------------------------------ */

export function buildSkills(lang: Locale): SkillGroup[] {
  const since = new Map<TechId, number>();
  const uses = new Map<TechId, number>();

  const count = (id: TechId, year: number) => {
    since.set(id, Math.min(since.get(id) ?? Infinity, year));
    uses.set(id, (uses.get(id) ?? 0) + 1);
  };

  for (const role of roles) {
    const year = parse(role.start).y;
    role.tech.forEach((id) => count(id, year));
    role.projects.forEach((p) => p.tech.forEach((id) => count(id, year)));
  }

  const levelRank: Record<TechLevel, number> = { advanced: 0, intermediate: 1, basic: 2 };

  return techCategories.map((category) => ({
    id: category.id,
    label: pick(category.label, lang),
    items: (Object.keys(tech) as TechId[])
      .filter((id) => tech[id].category === category.id && since.has(id))
      .map((id) => {
        const t = tech[id] as { label: string; level?: TechLevel };
        const first = since.get(id)!;
        return {
          id,
          label: t.label,
          level: t.level,
          since: first,
          years: profile.asOfYear - first,
          uses: uses.get(id) ?? 0,
        };
      })
      .sort(
        (a, b) =>
          (a.level ? levelRank[a.level] : 3) - (b.level ? levelRank[b.level] : 3) ||
          a.since - b.since
      ),
  }));
}

/** Datos para la línea de resumen del hero. */
export function careerFacts() {
  const firstJob = Math.min(...roles.map((r) => parse(r.start).y));
  const companyCount = new Set(roles.map((r) => r.company)).size;
  const skills = buildSkills('en').flatMap((g) => g.items);
  const sinceOf = (id: TechId) => skills.find((s) => s.id === id)?.since;
  return {
    firstJob,
    roles: roles.length,
    companies: companyCount,
    reactSince: sinceOf('react'),
    drupalSince: sinceOf('drupal'),
  };
}

/* ------------------------------------------------------------------ */
/* Proyectos y casos de estudio                                         */
/* ------------------------------------------------------------------ */

const localize = (value: string | Localized, lang: Locale) =>
  typeof value === 'string' ? value : pick(value, lang);

/** Todos los proyectos, del más reciente al más antiguo. */
export function projectIndex() {
  return roles.flatMap((role) =>
    role.projects.map((project) => ({ project, role, company: companies[role.company] }))
  );
}

export type SystemPartData = { label: string; note: string };

/** Un elemento de la galería con sus textos ya traducidos (imagen o video). */
type Translated<M> = M extends Media
  ? Omit<M, 'alt' | 'caption'> & { alt: string; caption: string }
  : never;
export type MediaData = Translated<Media>;

const localizePart = (part: SystemPart, lang: Locale): SystemPartData => ({
  label: pick(part.label, lang),
  note: pick(part.note, lang),
});

const localizeMedia = (media: Media, lang: Locale): MediaData => ({
  ...media,
  alt: pick(media.alt, lang),
  caption: pick(media.caption, lang),
});

export type CaseStudyData = {
  id: string;
  name: string;
  url?: string;
  summary: string;
  hash: string;
  branch: string;
  lane: number;
  company: string;
  roleTitle: string;
  period: string;
  duration: string;
  roleHighlights: string[];
  tech: TechId[];
  challenge?: string;
  architecture?: { label: string; note: string; via?: string }[];
  /** Rol dentro del proyecto, si el caso lo detalla. */
  projectRole?: string;
  system?: { core: SystemPartData; parts: SystemPartData[] };
  contributions?: string[];
  results?: string[];
  gallery?: MediaData[];
  prev?: { id: string; name: string };
  next?: { id: string; name: string };
};

export function buildCaseStudy(id: string, lang: Locale): CaseStudyData | null {
  const all = projectIndex();
  const index = all.findIndex((entry) => entry.project.id === id);
  if (index === -1) return null;

  const { project, role, company } = all[index];
  const cs = project.caseStudy;
  const neighbour = (i: number) =>
    all[i] ? { id: all[i].project.id, name: all[i].project.name } : undefined;

  return {
    id: project.id,
    name: project.name,
    url: project.url,
    summary: pick(project.summary, lang),
    hash: shortHash(project.id),
    branch: company.branch,
    lane: company.lane,
    company: company.name,
    roleTitle: pick(role.title, lang),
    period: `${formatMonth(role.start, lang)} — ${formatMonth(role.end, lang)}`,
    duration: formatDuration(monthsBetween(role.start, role.end), lang),
    roleHighlights: pick(role.highlights, lang),
    tech: project.tech,
    challenge: cs?.challenge && pick(cs.challenge, lang),
    architecture: cs?.architecture?.map((step) => ({
      label: localize(step.label, lang),
      note: pick(step.note, lang),
      via: step.via && pick(step.via, lang),
    })),
    projectRole: cs?.role && pick(cs.role, lang),
    system: cs?.system && {
      core: localizePart(cs.system.core, lang),
      parts: cs.system.parts.map((part) => localizePart(part, lang)),
    },
    contributions: cs?.contributions && pick(cs.contributions, lang),
    results: cs?.results && pick(cs.results, lang),
    gallery: cs?.gallery?.map((media) => localizeMedia(media, lang)),
    // "Anterior" = más reciente en el historial; "siguiente" = más antiguo.
    prev: neighbour(index - 1),
    next: neighbour(index + 1),
  };
}

/* ------------------------------------------------------------------ */
/* Sección de proyectos del inicio                                      */
/* ------------------------------------------------------------------ */

export type ProjectCard = {
  id: string;
  name: string;
  summary: string;
  company: string;
  lane: number;
  role: string;
  year: string;
  tech: string[];
  /** Primera imagen de la galería. */
  cover?: { src: string; width: number; height: number; alt: string };
};

/** Tecnologías que se muestran en cada tarjeta; el resto queda en el caso. */
const CARD_TECH = 4;

export function buildProjectCards(lang: Locale): ProjectCard[] {
  return projectIndex().map(({ project, role, company }) => {
    const cs = project.caseStudy;
    const cover = cs?.gallery?.find((media) => media.kind === 'image');
    const start = parse(role.start).y;
    const end = parse(role.end).y;
    return {
      id: project.id,
      name: project.name,
      summary: pick(project.summary, lang),
      company: company.name,
      lane: company.lane,
      role: pick(cs?.role ?? role.title, lang),
      year: start === end ? String(start) : `${start}–${end}`,
      tech: project.tech.slice(0, CARD_TECH).map((id) => tech[id].label),
      cover: cover && {
        src: cover.src,
        width: cover.width,
        height: cover.height,
        alt: pick(cover.alt, lang),
      },
    };
  });
}

/* ------------------------------------------------------------------ */
/* Hoja de vida (PDF)                                                   */
/* ------------------------------------------------------------------ */

export function buildCv(lang: Locale) {
  return {
    roles: roles.map((role) => {
      const company = companies[role.company];
      return {
        id: role.id,
        company: company.name,
        city: company.city,
        lane: company.lane,
        title: pick(role.title, lang),
        period: `${formatMonth(role.start, lang)} — ${formatMonth(role.end, lang)}`,
        duration: formatDuration(monthsBetween(role.start, role.end), lang),
        highlights: pick(role.highlights, lang),
        tech: role.tech.map((id) => tech[id].label),
        projects: role.projects.map((p) => ({ name: p.name, summary: pick(p.summary, lang) })),
      };
    }),
    education: milestones.map((m) => ({
      title: pick(m.title, lang),
      place: m.place,
      year: String(parse(m.date).y),
    })),
    skills: buildSkills(lang),
  };
}

/* ------------------------------------------------------------------ */
/* Evolución del stack (gráfico de tramos por tecnología)               */
/* ------------------------------------------------------------------ */

/** Mes como número continuo: 2020-07 → 2020.5 (inicio del mes). */
const toYear = (date: YearMonth) => {
  const { y, m } = parse(date);
  return y + (m - 1) / 12;
};

export type EvolutionRow = {
  id: TechId;
  label: string;
  since: number;
  segments: {
    roleId: string;
    company: string;
    lane: number;
    role: string;
    period: string;
    from: number;
    to: number;
  }[];
};

export function buildStackEvolution(lang: Locale) {
  const rows = new Map<TechId, EvolutionRow>();
  // Del más antiguo al más reciente, para que los tramos queden en orden.
  for (const role of [...roles].reverse()) {
    const company = companies[role.company];
    const used = new Set<TechId>([...role.tech, ...role.projects.flatMap((p) => p.tech)]);
    for (const id of used) {
      const row = rows.get(id) ?? {
        id,
        label: tech[id].label,
        since: parse(role.start).y,
        segments: [],
      };
      row.segments.push({
        roleId: role.id,
        company: company.name,
        lane: company.lane,
        role: pick(role.title, lang),
        period: `${formatMonth(role.start, lang)} — ${formatMonth(role.end, lang)}`,
        from: toYear(role.start),
        to: toYear(role.end),
      });
      rows.set(id, row);
    }
  }

  const sorted = [...rows.values()].sort(
    (a, b) => a.segments[0].from - b.segments[0].from || b.segments.length - a.segments.length
  );
  const from = Math.floor(Math.min(...sorted.map((r) => r.segments[0].from)));
  const to = Math.max(...roles.map((r) => toYear(r.end)));

  return {
    rows: sorted,
    range: { from, to },
    companies: Object.values(companies)
      .sort((a, b) => a.lane - b.lane)
      .map((c) => ({ name: c.name, lane: c.lane })),
  };
}

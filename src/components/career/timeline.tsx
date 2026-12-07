'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { TechId } from '@/content/tech';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import type { Row, View } from '@/lib/career';
import { useExplorer } from './explorer-context';
import { GraphCell, type NodeShape } from './graph';
import { CURVE_HEIGHT, GRAPH_WIDTH, NODE_Y, laneColor } from './graph-geometry';
import { ProjectName } from './project-name';
import { ScrollAnt } from './scroll-ant';

type Props = {
  lang: Locale;
  rows: Record<View, Row[]>;
  techLabels: Record<TechId, string>;
};

const shapeOf = (row: Row): NodeShape => {
  switch (row.kind) {
    case 'head':
      return 'head';
    case 'role':
      return 'branch';
    case 'project':
      return 'commit';
    case 'merge':
    case 'branch':
      return 'merge';
    case 'tag':
      return 'tag';
  }
};

export function Timeline({ lang, rows, techLabels }: Props) {
  const t = getDictionary(lang).history;
  const { view, setView, tech, clearTech } = useExplorer();
  // Solo se anima al cambiar de vista: en la primera carga el contenido se ve de inmediato.
  const [animate, setAnimate] = useState(false);
  const visible = rows[view];
  const matches = tech ? visible.filter((r) => r.tech.includes(tech)).length : 0;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div
          role="group"
          aria-label={t.viewsLabel}
          className="inline-flex rounded-full border border-rule bg-surface p-1 font-mono text-xs"
        >
          {(Object.keys(t.views) as View[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => {
                setAnimate(true);
                setView(id);
              }}
              className="rounded-full px-4 py-2 text-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {t.views[id]}
            </button>
          ))}
        </div>

        <p aria-live="polite" className="flex min-h-9 items-center gap-3 text-sm text-muted">
          {tech && (
            <>
              <span>{t.filtering(techLabels[tech], matches)}</span>
              <button
                type="button"
                onClick={clearTech}
                className="rounded-full border border-rule px-3 py-1 font-mono text-xs text-ink transition-colors hover:border-ink"
              >
                {t.clearFilter} ×
              </button>
            </>
          )}
        </p>
      </div>

      <ol key={view} className="relative">
        <ScrollAnt />
        {visible.map((row, index) => {
          const match = tech !== null && row.tech.includes(tech);
          const dim = tech !== null && !match;
          const hasCurve = row.kind === 'merge' || row.kind === 'branch';
          return (
            <li
              key={row.id}
              className={`relative grid ${animate ? 'animate-[row-in_400ms_ease-out_both]' : ''}`}
              style={{
                gridTemplateColumns: `${GRAPH_WIDTH}px 1fr`,
                minHeight: hasCurve ? NODE_Y + CURVE_HEIGHT + 10 : undefined,
                animationDelay: animate ? `${Math.min(index, 12) * 25}ms` : undefined,
              }}
            >
              <GraphCell graph={row.graph} shape={shapeOf(row)} highlighted={match} />
              <div
                className={`col-start-2 min-w-0 py-3 pl-2 transition-opacity duration-300 ${dim ? 'opacity-30' : ''}`}
              >
                <Commit row={row} view={view} lang={lang} techLabels={techLabels} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Meta({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.7rem] leading-6 text-muted">
      {children}
    </p>
  );
}

function Hash({ value, hideOnMobile = false }: { value: string; hideOnMobile?: boolean }) {
  return <span className={`text-muted/80 ${hideOnMobile ? 'hidden sm:inline' : ''}`}>{value}</span>;
}

function BranchPill({ name, lane }: { name: string; lane: number }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2 leading-5 text-ink"
      style={{ borderColor: laneColor(lane) }}
    >
      <span className="size-1.5 rounded-full" style={{ background: laneColor(lane) }} />
      {name}
    </span>
  );
}

function TechTags({
  ids,
  lang,
  techLabels,
}: {
  ids: TechId[];
  lang: Locale;
  techLabels: Record<TechId, string>;
}) {
  const t = getDictionary(lang).history;
  const { tech, toggleTech } = useExplorer();
  if (!ids.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <li key={id}>
          <button
            type="button"
            aria-pressed={tech === id}
            title={t.filterBy(techLabels[id])}
            onClick={() => toggleTech(id)}
            className="rounded-md border border-rule bg-surface px-2 py-0.5 font-mono text-[0.68rem] text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink"
          >
            {techLabels[id]}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Commit({
  row,
  view,
  lang,
  techLabels,
}: {
  row: Row;
  view: View;
  lang: Locale;
  techLabels: Record<TechId, string>;
}) {
  const t = getDictionary(lang).history;

  switch (row.kind) {
    case 'head':
      return (
        <div>
          <Meta>
            <span className="rounded-full bg-ink px-2 leading-5 text-paper">HEAD → main</span>
            <Hash value={row.hash} />
          </Meta>
          <p className="mt-1 text-lg font-semibold">
            {t.head}{' '}
            <a href="#contacto" className="text-accent underline-offset-4 hover:underline">
              {t.headCta} →
            </a>
          </p>
        </div>
      );

    case 'merge':
      return (
        <Meta>
          <Hash value={row.hash} hideOnMobile />
          <span>{t.merge(row.branch)}</span>
          <span>· {row.date}</span>
        </Meta>
      );

    case 'branch':
      return (
        <Meta>
          <Hash value={row.hash} hideOnMobile />
          <span>
            checkout -b <span style={{ color: laneColor(row.lane) }}>{row.branch}</span>
          </span>
          <span>· {row.date}</span>
        </Meta>
      );

    case 'tag':
      return (
        <div>
          <Meta>
            <span className="rounded-full border border-ink px-2 leading-5 text-ink">
              tag: {row.tag}
            </span>
            <Hash value={row.hash} />
          </Meta>
          <p className="mt-1 font-semibold">{row.title}</p>
          <p className="text-sm text-muted">{row.place}</p>
        </div>
      );

    case 'project':
      return (
        <article>
          <Meta>
            <Hash value={row.hash} />
            <span>
              feat(<span style={{ color: laneColor(row.lane) }}>{row.branch}</span>)
            </span>
          </Meta>
          <h3 className="mt-1 flex flex-wrap items-baseline gap-x-3 text-lg font-semibold">
            <Link
              href={`/${lang}/projects/${row.id}`}
              transitionTypes={['nav-forward']}
              className="underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink"
            >
              <ProjectName id={row.id}>{row.name}</ProjectName>
            </Link>
            {row.url && (
              <a
                href={row.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs font-normal text-muted transition-colors hover:text-ink"
              >
                {t.visit} ↗
              </a>
            )}
          </h3>
          <p className="mt-1 max-w-prose text-[0.95rem] text-muted">{row.summary}</p>
          <TechTags ids={row.tech} lang={lang} techLabels={techLabels} />
        </article>
      );

    case 'role': {
      const showDetail = view === 'companies';
      return (
        <article>
          <Meta>
            <Hash value={row.hash} />
            <BranchPill name={row.branch} lane={row.lane} />
            <span>{row.period}</span>
            <span>· {row.duration}</span>
          </Meta>
          <h3
            className={`mt-1 font-semibold leading-snug ${row.compact ? 'text-base' : 'text-xl'}`}
          >
            {row.title}
            <span className="font-normal text-muted"> · {row.company}</span>
          </h3>
          {!row.compact && (
            <p className="mt-1 max-w-prose text-[0.95rem] text-muted">{row.summary}</p>
          )}
          {showDetail && (
            <ul className="mt-3 max-w-prose space-y-1.5 text-[0.95rem]">
              {row.highlights.map((h) => (
                <li key={h} className="relative pl-5">
                  <span
                    aria-hidden
                    className="absolute top-[0.65em] left-0 h-0.5 w-2.5"
                    style={{ background: laneColor(row.lane) }}
                  />
                  {h}
                </li>
              ))}
            </ul>
          )}
          {showDetail && row.projects.length > 0 && (
            <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-xs">
              <span className="text-muted">{getDictionary(lang).cv.projects}:</span>
              {row.projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/${lang}/projects/${project.id}`}
                  transitionTypes={['nav-forward']}
                  className="underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {project.name}
                </Link>
              ))}
            </p>
          )}
          {!row.compact && <TechTags ids={row.tech} lang={lang} techLabels={techLabels} />}
        </article>
      );
    }
  }
}

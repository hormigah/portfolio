'use client';

import { useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import type { EvolutionRow } from '@/lib/career';
import { useExplorer } from './explorer-context';
import { laneColor } from './graph-geometry';

type Props = {
  lang: Locale;
  rows: EvolutionRow[];
  range: { from: number; to: number };
  companies: { name: string; lane: number }[];
  onSelect: (id: EvolutionRow['id']) => void;
};

type Tip = { row: EvolutionRow; x: number; y: number };

/** Ancho de la columna de etiquetas; el resto es la pista de años. */
const LABEL_COL = 'clamp(5.5rem, 22vw, 8rem)';
const TOOLTIP_WIDTH = 256;

/**
 * Tramos por tecnología: cada fila es una tecnología y cada tramo un rol donde
 * se usó, con el color de la empresa (paleta validada en globals.css).
 */
export function StackEvolution({ lang, rows, range, companies, onSelect }: Props) {
  const t = getDictionary(lang).stack;
  const { tech } = useExplorer();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  const span = range.to - range.from;
  const pct = (value: number) => ((value - range.from) / span) * 100;
  const years = Array.from(
    { length: Math.floor(range.to) - range.from + 1 },
    (_, i) => range.from + i
  );

  const show = (row: EvolutionRow, element: HTMLElement, clientX?: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const box = wrap.getBoundingClientRect();
    const rowBox = element.getBoundingClientRect();
    const x = clientX ?? rowBox.left + rowBox.width * 0.6;
    setTip({
      row,
      x: Math.min(Math.max(x - box.left + 12, 0), box.width - TOOLTIP_WIDTH),
      y: rowBox.bottom - box.top + 6,
    });
  };

  return (
    <figure aria-label={t.chartLabel(range.from, Math.floor(range.to))}>
      <figcaption className="mb-6 max-w-2xl text-sm text-muted">{t.caption}</figcaption>

      <ul aria-label={t.legendLabel} className="mb-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {companies.map((c) => (
          <li key={c.lane} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-2.5 w-4 rounded-[3px]"
              style={{ background: laneColor(c.lane) }}
            />
            {c.name}
          </li>
        ))}
      </ul>

      <div ref={wrapRef} className="relative" onPointerLeave={() => setTip(null)}>
        {/* Eje de años */}
        <div aria-hidden className="grid" style={{ gridTemplateColumns: `${LABEL_COL} 1fr` }}>
          <span />
          <div className="relative mb-2 h-4 font-mono text-[0.62rem] text-muted">
            {years.map((year) => (
              <span
                key={year}
                className={`absolute -translate-x-1/2 ${year % 2 ? 'hidden sm:block' : ''}`}
                style={{ left: `${pct(year)}%` }}
              >
                {year}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          {/* Líneas de guía: una por año, finas y recesivas. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid"
            style={{ gridTemplateColumns: `${LABEL_COL} 1fr` }}
          >
            <span />
            <div className="relative">
              {years.map((year) => (
                <span
                  key={year}
                  className="absolute inset-y-0 w-px bg-rule"
                  style={{ left: `${pct(year)}%` }}
                />
              ))}
            </div>
          </div>

          <ul>
            {rows.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  aria-pressed={tech === row.id}
                  aria-label={`${row.label}: ${row.segments.map((s) => `${s.company}, ${s.period}`).join('; ')}`}
                  onClick={() => onSelect(row.id)}
                  onPointerMove={(event) => show(row, event.currentTarget, event.clientX)}
                  onFocus={(event) => show(row, event.currentTarget)}
                  onBlur={() => setTip(null)}
                  className="group relative grid h-7 w-full items-center rounded-md text-left transition-colors hover:bg-rule/45 focus-visible:bg-rule/45 aria-pressed:bg-accent/10"
                  style={{ gridTemplateColumns: `${LABEL_COL} 1fr` }}
                >
                  <span className="truncate pr-3 pl-1 text-xs font-semibold sm:text-sm group-aria-pressed:text-accent">
                    {row.label}
                  </span>
                  <span className="relative h-full">
                    {row.segments.map((s) => (
                      <span
                        key={s.roleId}
                        aria-hidden
                        // 1px de aire a cada lado: dos roles contiguos quedan separados por 2px.
                        className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-[4px] transition-[filter] group-hover:brightness-110"
                        style={{
                          left: `calc(${pct(s.from)}% + 1px)`,
                          width: `max(calc(${pct(s.to) - pct(s.from)}% - 2px), 3px)`,
                          background: laneColor(s.lane),
                        }}
                      />
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-20 rounded-xl border border-rule bg-surface px-4 py-3 shadow-lg"
            style={{ left: tip.x, top: tip.y, width: TOOLTIP_WIDTH }}
          >
            <p className="mb-2 text-sm font-semibold">{tip.row.label}</p>
            <ul className="space-y-1.5">
              {tip.row.segments.map((s) => (
                <li key={s.roleId} className="flex gap-2.5">
                  <span
                    aria-hidden
                    className="mt-[0.55em] h-0.5 w-3 shrink-0 rounded-full"
                    style={{ background: laneColor(s.lane) }}
                  />
                  <span>
                    <span className="block font-mono text-xs font-semibold text-ink">
                      {s.period}
                    </span>
                    <span className="block text-xs text-muted">
                      {s.company} · {s.role}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <details className="mt-8 text-sm">
        <summary className="cursor-pointer font-mono text-xs text-muted hover:text-ink">
          {t.tableToggle}
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left">
            <thead className="font-mono text-[0.68rem] tracking-wide text-muted uppercase">
              <tr className="border-b border-ink">
                <th className="py-2 pr-4 font-normal">{t.table.tech}</th>
                <th className="py-2 pr-4 font-normal">{t.table.company}</th>
                <th className="py-2 pr-4 font-normal">{t.table.role}</th>
                <th className="py-2 font-normal">{t.table.period}</th>
              </tr>
            </thead>
            <tbody>
              {rows.flatMap((row) =>
                row.segments.map((s, i) => (
                  <tr key={`${row.id}-${s.roleId}`} className="border-b border-rule">
                    <td className="py-1.5 pr-4 font-semibold">{i === 0 ? row.label : ''}</td>
                    <td className="py-1.5 pr-4">{s.company}</td>
                    <td className="py-1.5 pr-4 text-muted">{s.role}</td>
                    <td className="py-1.5 font-mono text-xs tabular-nums">{s.period}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

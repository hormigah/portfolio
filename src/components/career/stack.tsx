'use client';

import { useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import type { buildStackEvolution, SkillGroup } from '@/lib/career';
import { useExplorer } from './explorer-context';
import { StackEvolution } from './stack-evolution';

type Props = {
  lang: Locale;
  groups: SkillGroup[];
  /** Eje de la mini línea de tiempo de cada tecnología. */
  range: { from: number; to: number };
  evolution: ReturnType<typeof buildStackEvolution>;
};

type StackView = 'evolution' | 'list';

export function Stack({ lang, groups, range, evolution }: Props) {
  const t = getDictionary(lang);
  const { tech, toggleTech } = useExplorer();
  const [view, setView] = useState<StackView>('evolution');
  const span = range.to - range.from;

  const select = (id: Parameters<typeof toggleTech>[0]) => {
    const activating = tech !== id;
    toggleTech(id);
    if (activating) {
      document.getElementById('historial')?.scrollIntoView({ block: 'start' });
    }
  };

  return (
    <div>
      <div
        role="group"
        aria-label={t.stack.viewsLabel}
        className="mb-10 inline-flex rounded-full border border-rule bg-paper p-1 font-mono text-xs"
      >
        {(Object.keys(t.stack.views) as StackView[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className="rounded-full px-4 py-2 text-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {t.stack.views[id]}
          </button>
        ))}
      </div>

      {view === 'evolution' ? (
        <StackEvolution lang={lang} {...evolution} onSelect={select} />
      ) : (
        <SkillList
          lang={lang}
          groups={groups}
          span={span}
          from={range.from}
          tech={tech}
          onSelect={select}
        />
      )}
    </div>
  );
}

function SkillList({
  lang,
  groups,
  span,
  from,
  tech,
  onSelect,
}: {
  lang: Locale;
  groups: SkillGroup[];
  span: number;
  from: number;
  tech: string | null;
  onSelect: (id: SkillGroup['items'][number]['id']) => void;
}) {
  const t = getDictionary(lang);
  return (
    <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`stack-${group.id}`}>
          <h3
            id={`stack-${group.id}`}
            className="border-b border-ink pb-2 font-mono text-xs tracking-wide uppercase"
          >
            {group.label}
          </h3>
          <ul>
            {group.items.map((item) => {
              const start = ((item.since - from) / span) * 100;
              return (
                <li key={item.id} className="border-b border-rule">
                  <button
                    type="button"
                    aria-pressed={tech === item.id}
                    onClick={() => onSelect(item.id)}
                    title={t.history.filterBy(item.label)}
                    className="group block w-full py-3 text-left"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold transition-colors group-hover:text-accent group-aria-pressed:text-accent">
                        {item.label}
                      </span>
                      <span className="shrink-0 font-mono text-[0.68rem] text-muted">
                        {t.stack.since(item.since)} · {t.stack.years(item.years)}
                      </span>
                    </span>
                    {/* Mini línea de tiempo: desde el primer uso hasta hoy. */}
                    <span aria-hidden className="relative mt-2 block h-px bg-rule">
                      <span
                        className="absolute inset-y-[-1px] right-0 bg-ink transition-colors group-hover:bg-accent group-aria-pressed:bg-accent"
                        style={{ left: `${start}%` }}
                      />
                      <span
                        className="absolute top-1/2 size-[7px] -translate-1/2 rounded-full border-[1.5px] border-ink bg-paper group-aria-pressed:border-accent"
                        style={{ left: `${start}%` }}
                      />
                    </span>
                    {item.level && (
                      <span className="mt-1.5 block font-mono text-[0.65rem] text-muted">
                        {t.stack.levels[item.level]}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

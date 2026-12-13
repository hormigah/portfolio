import Image from 'next/image';
import Link from 'next/link';
import { laneColor } from '@/components/career/graph-geometry';
import type { Locale } from '@/i18n/config';
import type { ProjectCard } from '@/lib/career';

/**
 * Tarjetas de los proyectos, del más reciente al más antiguo. Cada una lleva a
 * su caso. Los proyectos sin capturas muestran su nombre sobre el papel de puntos.
 */
export function ProjectGrid({ lang, cards }: { lang: Locale; cards: ProjectCard[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const color = laneColor(card.lane);
        return (
          <li key={card.id}>
            <Link
              href={`/${lang}/projects/${card.id}`}
              transitionTypes={['nav-forward']}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-rule bg-paper transition-colors hover:border-ink"
            >
              <div className="aspect-[16/10] overflow-hidden border-b border-rule bg-surface">
                {card.cover ? (
                  <Image
                    src={card.cover.src}
                    width={card.cover.width}
                    height={card.cover.height}
                    alt={card.cover.alt}
                    unoptimized
                    className="size-full object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="dot-grid flex size-full items-center justify-center p-6">
                    <span
                      aria-hidden
                      className="font-mono text-xl font-semibold tracking-[-0.03em] break-all"
                      style={{ color }}
                    >
                      {card.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="flex items-center gap-2 font-mono text-xs text-muted">
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: color }}
                  />
                  {card.company} · {card.year}
                </p>
                <h3 className="mt-2 font-mono text-xl font-semibold tracking-[-0.02em] break-words underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-ink">
                  {card.name}
                </h3>
                <p className="mt-1 text-sm">{card.role}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                  {card.summary}
                </p>
                {card.tech.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
                    {card.tech.map((label) => (
                      <li
                        key={label}
                        className="rounded-md border border-rule px-2 py-0.5 font-mono text-[0.7rem] text-muted"
                      >
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

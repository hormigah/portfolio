import { Fragment } from 'react';
import { laneColor } from '@/components/career/graph-geometry';

type Step = { label: string; note: string; via?: string };

/**
 * Diagrama de flujo lineal: cajas conectadas por la línea de color de la rama,
 * como un tramo del git graph. Horizontal en escritorio, vertical en móvil.
 */
export function Architecture({
  steps,
  lane,
  label,
}: {
  steps: Step[];
  lane: number;
  label: string;
}) {
  const color = laneColor(lane);

  return (
    <figure aria-label={label} className="flex flex-col items-stretch md:flex-row md:items-center">
      {steps.map((step, index) => (
        <Fragment key={step.label}>
          <div className="rounded-xl border border-ink bg-surface px-5 py-4 md:min-w-40">
            <p className="font-mono text-sm font-semibold">{step.label}</p>
            <p className="mt-1 text-sm text-muted">{step.note}</p>
          </div>

          {index < steps.length - 1 && (
            <div className="relative flex min-h-16 items-center justify-center md:min-h-0 md:min-w-28 md:flex-1">
              {/* Línea: vertical en móvil, horizontal en escritorio. */}
              <span
                aria-hidden
                className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 md:hidden"
                style={{ background: color }}
              />
              <span
                aria-hidden
                className="absolute inset-x-0 top-1/2 hidden h-0.5 -translate-y-1/2 md:block"
                style={{ background: color }}
              />
              {/* Punta de flecha */}
              <span
                aria-hidden
                className="absolute bottom-0 left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 md:top-1/2 md:right-0 md:bottom-auto md:left-auto md:translate-x-0 md:-translate-y-1/2 md:-rotate-45"
                style={{ borderColor: color }}
              />
              {step.via && (
                <span className="relative rounded-full border border-rule bg-paper px-2 font-mono text-[0.68rem] leading-5 text-muted">
                  {step.via}
                </span>
              )}
            </div>
          )}
        </Fragment>
      ))}
    </figure>
  );
}

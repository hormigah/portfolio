import { laneColor } from '@/components/career/graph-geometry';

type Part = { label: string; note: string };

/**
 * Las piezas de un sistema como ramas que salen de un núcleo, igual que en el
 * git graph. Solo nombra funciones (sitio, cuentas, pagos…), no tecnologías.
 */
export function SystemMap({
  core,
  parts,
  lane,
  label,
}: {
  core: Part;
  parts: Part[];
  lane: number;
  label: string;
}) {
  const color = laneColor(lane);

  return (
    <figure aria-label={label}>
      <div className="relative flex items-start gap-4">
        <span
          aria-hidden
          className="mt-1 size-3.5 shrink-0 rounded-full"
          style={{ background: color }}
        />
        {/* Une el nodo con el riel de las ramas. */}
        <span
          aria-hidden
          className="absolute top-4 bottom-0 left-1.5 w-0.5"
          style={{ background: color }}
        />
        <div>
          <p className="font-mono text-sm font-semibold">{core.label}</p>
          <p className="mt-0.5 text-sm text-muted">{core.note}</p>
        </div>
      </div>

      {/* El riel parte del centro del nodo (7px) menos la mitad de su grosor. */}
      <ul className="ml-1.5">
        {parts.map((part, index) => (
          <li key={part.label} className="relative pt-5 pl-6">
            {index < parts.length - 1 && (
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-0.5"
                style={{ background: color }}
              />
            )}
            {/* Codo de la rama: baja por el riel y gira hacia la tarjeta. */}
            <span
              aria-hidden
              className="absolute top-0 left-0 h-[2.625rem] w-6 rounded-bl-xl border-b-2 border-l-2"
              style={{ borderColor: color }}
            />
            <div className="rounded-xl border border-ink bg-surface px-5 py-3">
              <p className="font-mono text-sm font-semibold">{part.label}</p>
              <p className="mt-0.5 text-sm text-muted">{part.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}

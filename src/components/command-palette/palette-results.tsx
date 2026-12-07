import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import type { Command, CommandGroup } from './search';

type Props = {
  lang: Locale;
  listId: string;
  query: string;
  grouped: CommandGroup[];
  current: Command | undefined;
  onHover: (command: Command) => void;
  onRun: (command: Command) => void;
};

/** La lista de resultados (listbox) que controla el campo de la paleta. */
export function PaletteResults({ lang, listId, query, grouped, current, onHover, onRun }: Props) {
  const p = getDictionary(lang).palette;

  if (grouped.length === 0) {
    return <p className="px-3 py-8 text-center text-sm text-muted">{p.empty(query)}</p>;
  }

  return (
    <ul id={listId} role="listbox" aria-label={p.label}>
      {grouped.map(({ group, items }) => (
        <li key={group} role="presentation">
          <p
            aria-hidden
            className="px-3 pt-3 pb-1 font-mono text-[0.65rem] tracking-wide text-muted uppercase"
          >
            {p.groups[group]}
          </p>
          <ul role="presentation">
            {items.map((command) => {
              const selected = command === current;
              return (
                // El foco se queda en el campo (aria-activedescendant): ↑/↓ y Enter
                // recorren y eligen; el mouse usa estos manejadores.
                <li
                  key={command.id}
                  id={`${listId}-${command.id}`}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => onHover(command)}
                  onClick={() => onRun(command)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm aria-selected:bg-ink aria-selected:text-paper"
                >
                  <span>{command.label}</span>
                  {command.hint && (
                    <span
                      className={`font-mono text-[0.7rem] ${selected ? 'text-paper/70' : 'text-muted'}`}
                    >
                      {command.hint}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}

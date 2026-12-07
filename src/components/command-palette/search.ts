export type Group = 'navigate' | 'projects' | 'filter' | 'actions';

export type Command = {
  id: string;
  group: Group;
  label: string;
  hint?: string;
  keywords?: string;
  /** Devuelve 'keep-open' si la paleta debe seguir abierta (p. ej. al copiar). */
  run: () => void | 'keep-open';
};

export type CommandGroup = { group: Group; items: Command[] };

const GROUP_ORDER: Group[] = ['navigate', 'projects', 'filter', 'actions'];
/** Con la búsqueda vacía solo se muestran algunos filtros para no saturar. */
const FILTERS_WHEN_EMPTY = 6;

/** Minúsculas y sin tildes: "Español" encuentra "espanol". */
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/**
 * Filtra los comandos por todas las palabras de la búsqueda y los agrupa en el
 * orden de la paleta. `ordered` es la lista plana que recorren ↑/↓.
 */
export function searchCommands(commands: Command[], query: string) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  let filters = 0;
  const results = words.length
    ? commands.filter((c) => {
        const haystack = normalize(`${c.label} ${c.hint ?? ''} ${c.keywords ?? ''}`);
        return words.every((w) => haystack.includes(w));
      })
    : commands.filter((c) => c.group !== 'filter' || filters++ < FILTERS_WHEN_EMPTY);

  const grouped: CommandGroup[] = GROUP_ORDER.map((group) => ({
    group,
    items: results.filter((c) => c.group === group),
  })).filter((g) => g.items.length);

  return { grouped, ordered: grouped.flatMap((g) => g.items) };
}

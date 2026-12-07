"use client";

import { useCareerNav } from "@/components/career/use-career-nav";
import type { TechId } from "@/content/tech";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

type Props = { lang: Locale; items: { id: TechId; label: string }[] };

/** Cada tecnología lleva al historial (vista por proyecto) filtrado por ella. */
export function CaseTechTags({ lang, items }: Props) {
  const t = getDictionary(lang).project;
  const { showTech } = useCareerNav(lang);

  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            title={t.filterHint(item.label)}
            onClick={() => showTech(item.id, { view: "projects" })}
            className="rounded-md border border-rule bg-paper px-2 py-0.5 font-mono text-[0.7rem] text-muted transition-colors hover:border-ink hover:text-ink"
          >
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

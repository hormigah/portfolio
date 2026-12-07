"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";
import type { TechId } from "@/content/tech";
import type { Locale } from "@/i18n/config";
import { useExplorer } from "./explorer-context";

export type Section = "historial" | "stack" | "pregunta" | "contacto";

/** Navegación hacia secciones de la portada desde cualquier página. */
export function useCareerNav(lang: Locale) {
  const router = useRouter();
  const pathname = usePathname();
  const { selectTech, setView } = useExplorer();
  const home = `/${lang}`;

  const goTo = useCallback(
    (section?: Section) => {
      if (pathname === home) {
        if (section) {
          document.getElementById(section)?.scrollIntoView({ block: "start" });
          history.replaceState(null, "", `#${section}`);
        } else {
          window.scrollTo({ top: 0 });
        }
        return;
      }
      router.push(section ? `${home}#${section}` : home, { transitionTypes: ["nav-back"] });
    },
    [pathname, home, router],
  );

  /** Filtra el historial por una tecnología y lo lleva a la vista de proyectos si viene de un caso. */
  const showTech = useCallback(
    (id: TechId, options?: { view?: "companies" | "projects" }) => {
      selectTech(id);
      if (options?.view) setView(options.view);
      goTo("historial");
    },
    [selectTech, setView, goTo],
  );

  return { goTo, showTech };
}

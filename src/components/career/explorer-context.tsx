"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import type { TechId } from "@/content/tech";
import type { View } from "@/lib/career";

type Explorer = {
  view: View;
  setView: (view: View) => void;
  tech: TechId | null;
  /** Activa el filtro; si ya estaba activo, lo quita. */
  toggleTech: (id: TechId) => void;
  selectTech: (id: TechId) => void;
  clearTech: () => void;
};

const ExplorerContext = createContext<Explorer | null>(null);

/**
 * Comparte la vista y el filtro de tecnología entre el historial, el stack,
 * los casos de estudio y la paleta ⌘K. Vive en el layout, así el estado se
 * conserva al navegar entre páginas.
 */
export function ExplorerProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>("companies");
  const [tech, setTech] = useState<TechId | null>(null);

  const toggleTech = useCallback(
    (id: TechId) => setTech((current) => (current === id ? null : id)),
    [],
  );
  const selectTech = useCallback((id: TechId) => setTech(id), []);
  const clearTech = useCallback(() => setTech(null), []);

  const value = useMemo(
    () => ({ view, setView, tech, toggleTech, selectTech, clearTech }),
    [view, tech, toggleTech, selectTech, clearTech],
  );

  return <ExplorerContext value={value}>{children}</ExplorerContext>;
}

export function useExplorer() {
  const context = use(ExplorerContext);
  if (!context) throw new Error("useExplorer debe usarse dentro de <ExplorerProvider>");
  return context;
}

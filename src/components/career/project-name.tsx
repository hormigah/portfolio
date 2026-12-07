import { ViewTransition, type ReactNode } from "react";

/**
 * El nombre de un proyecto. Al navegar entre el historial y el caso de estudio,
 * React lo anima de una posición a otra porque ambos comparten el mismo `name`.
 */
export function ProjectName({ id, children }: { id: string; children: ReactNode }) {
  return (
    <ViewTransition name={`project-${id}`} share="morph" default="none">
      <span className="inline-block">{children}</span>
    </ViewTransition>
  );
}

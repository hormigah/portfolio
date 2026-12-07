import { ViewTransition, type ReactNode } from 'react';

const directional = {
  'nav-forward': 'nav-forward',
  'nav-back': 'nav-back',
  default: 'none',
};

/**
 * Desliza el contenido hacia la izquierda al entrar a un caso de estudio
 * (nav-forward) y hacia la derecha al volver (nav-back). Va en cada page.tsx,
 * no en el layout: los layouts persisten y no disparan enter/exit.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={directional} exit={directional} default="none">
      {children}
    </ViewTransition>
  );
}

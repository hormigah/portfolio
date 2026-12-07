/** Eventos globales entre componentes que no comparten árbol (terminal, paleta). */
export const OPEN_TERMINAL = 'hormigah:open-terminal';

export const openTerminal = () => {
  window.dispatchEvent(new Event(OPEN_TERMINAL));
};

/** Eventos globales entre componentes que no comparten árbol (terminal, paleta, chat). */
export const OPEN_TERMINAL = "hormigah:open-terminal";
export const ASK_CV = "hormigah:ask-cv";

export type AskCvDetail = { question: string };

export const openTerminal = () => {
  window.dispatchEvent(new Event(OPEN_TERMINAL));
};

export const askCv = (question: string) => {
  window.dispatchEvent(new CustomEvent<AskCvDetail>(ASK_CV, { detail: { question } }));
};

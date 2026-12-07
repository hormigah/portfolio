export const THEME_STORAGE_KEY = 'theme';

/**
 * Corre antes del primer pintado para evitar el parpadeo del tema.
 * Ver node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

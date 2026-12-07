/**
 * URL pública del sitio, para metadatos, sitemap y robots.
 * Orden: SITE_URL (dominio propio) → dominio de producción de Vercel → local.
 */
function resolveSiteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:3000';
}

export const siteUrl = resolveSiteUrl();

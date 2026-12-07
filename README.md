# hormigah · portfolio

Portafolio de Wilder Villarraga: la carrera contada como un `git log` interactivo,
en español e inglés.

- **Historial** como grafo de git (por empresa o por proyecto) con filtro por tecnología.
- **Casos de estudio** con transiciones de vista.
- **Stack**: evolución por año y empresa, o lista.
- **⌘K** paleta de comandos y **Ctrl+`** terminal (`help` para ver los comandos).
- **CV en PDF** generado de los mismos datos (`/es/cv.pdf`, `/en/cv.pdf`).

Todo el contenido sale de `src/content/` (empresas, roles, proyectos, tecnologías y perfil).

## Desarrollo

```bash
npm install
npm run dev
```

Next.js 16 (App Router, Cache Components) · React 19 · Tailwind 4 · `@react-pdf/renderer`.

El sitio no usa servicios de pago: todo es estático y no hay funciones de servidor
salvo la redirección de idioma.

## Despliegue en Vercel

1. En [vercel.com/new](https://vercel.com/new), importa el repositorio `hormigah/portfolio`.
   Vercel detecta Next.js; no hace falta cambiar el comando de build ni el directorio de salida.
2. Despliega. No hace falta ninguna variable de entorno. Cada PR genera un preview
   y cada merge a `main` publica en producción. El plan gratuito (Hobby) alcanza.
3. Si agregas un dominio propio, define `SITE_URL` (por ejemplo `https://hormigah.dev`)
   en **Settings → Environment Variables** y vuelve a desplegar: las URLs canónicas,
   el sitemap y robots se fijan al compilar.

## Rutas

| Ruta | Tipo |
| --- | --- |
| `/` | Redirige a `/es` o `/en` según el navegador |
| `/[lang]`, `/[lang]/projects/[slug]` | Estáticas |
| `/[lang]/cv.pdf` | Estática (PDF generado en el build) |
| `/sitemap.xml`, `/robots.txt` | Estáticas |

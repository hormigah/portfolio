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

Requiere Node 26 (`nvm use`) y pnpm 10 (la versión exacta está en `packageManager`).

```bash
pnpm install
pnpm dev
```

| Comando                             | Qué hace                                      |
| ----------------------------------- | --------------------------------------------- |
| `pnpm lint` / `pnpm lint:fix`       | ESLint                                        |
| `pnpm format` / `pnpm format:check` | Prettier                                      |
| `pnpm type-check`                   | TypeScript sin emitir                         |
| `pnpm build`                        | Build de producción                           |
| `pnpm react-doctor --scope changed` | Revisa los componentes cambiados (solo avisa) |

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

## Versiones

Semver en `version` de `package.json`. Se sube en el PR con
`pnpm version <patch|minor|major> --no-git-tag-version`; al mergear a `main`,
`.github/workflows/release.yml` crea el tag y el GitHub Release. Guía completa en
[`docs/publicar.md`](docs/publicar.md).

## Agentes (Claude Code y Codex)

- [`AGENTS.md`](AGENTS.md): reglas del proyecto para cualquier agente. Codex lo lee directo;
  [`CLAUDE.md`](CLAUDE.md) lo importa para Claude Code.
- [`.agents/skills/`](.agents/skills): skills compartidos (`release`, `react-doctor`,
  `vercel-react-best-practices`). Codex los lee desde ahí y `.claude/skills/` tiene enlaces
  a las mismas carpetas.
- [`.claude/settings.json`](.claude/settings.json): comandos de verificación permitidos sin
  confirmación en Claude Code.

## Rutas

| Ruta                                 | Tipo                                        |
| ------------------------------------ | ------------------------------------------- |
| `/`                                  | Redirige a `/es` o `/en` según el navegador |
| `/[lang]`, `/[lang]/projects/[slug]` | Estáticas                                   |
| `/[lang]/cv.pdf`                     | Estática (PDF generado en el build)         |
| `/sitemap.xml`, `/robots.txt`        | Estáticas                                   |

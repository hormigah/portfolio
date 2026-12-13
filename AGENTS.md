<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Portafolio de Wilder Villarraga (hormigah)

Sitio personal: la carrera contada como un `git log` interactivo, en español e inglés. Next.js 16 (App Router, Cache Components), React 19, Tailwind 4, TypeScript. Se publica en Vercel desde `main`.

Las reglas de este archivo valen para cualquier agente (Codex lo lee directamente; Claude Code lo importa desde `CLAUDE.md`). Una restricción nueva ("nunca X", "siempre Y") se documenta aquí, no en `CLAUDE.md`.

## Comandos

- `pnpm dev`: servidor de desarrollo.
- `pnpm lint`, `pnpm format:check` (si falla, `pnpm format`; ESLint no revisa el formato), `pnpm type-check`, `pnpm build`: lo mismo que corre CI (`.github/workflows/ci.yml`). Un cambio no está listo si alguno falla.
- `pnpm react-doctor --scope changed`: revisa los componentes cambiados (rendimiento, errores, accesibilidad). Solo avisa; sus hallazgos son hipótesis que se confirman leyendo el código.
- Los tipos globales `PageProps`, `LayoutProps` y `RouteContext` los genera `next typegen` en `.next/types`: `pnpm type-check` lo corre antes de `tsc`. Tras agregar o mover rutas, el editor los ve con `pnpm exec next typegen`.
- Gestor: pnpm (versión en `packageManager`). Node: `engines.node` de `package.json`, que leen Vercel y CI; `.nvmrc` la repite y `@types/node` va en la misma mayor. Si cambia, se cambian los tres.

## Cómo está armado

- **Una sola fuente de datos.** Todo el contenido del CV vive en `src/content/` (`experience.ts`: empresas, roles, proyectos e hitos; `tech.ts`: tecnologías; `profile.ts`: perfil y redes). Las vistas no escriben datos a mano: los derivan en `src/lib/career.ts` (grafo, stack, casos de estudio, CV), `src/lib/terminal.ts` (archivos del terminal) y `src/lib/cv-document.tsx` (PDF).
- **Agregar un rol o proyecto** es editar `src/content/experience.ts` (y `tech.ts` si hay una tecnología nueva): el historial, la sección de proyectos, el stack, los casos de estudio, la paleta ⌘K, el terminal, el PDF y el sitemap se actualizan solos.
- **Galería de un proyecto:** los archivos van en `public/projects/<id>/` ya optimizados (WebP de 1600 px y una versión `-sm` de 800 px para la cuadrícula; video WebM corto, sin audio, con póster) y se declaran en `caseStudy.gallery`. Se sirven con `unoptimized`, sin pasar por el optimizador de imágenes de Vercel. La primera imagen es la portada de la tarjeta en el inicio. Solo capturas del sitio público, nunca de paneles internos.
- **Arquitectura de proyectos de clientes:** `caseStudy.system` la muestra a alto nivel, con piezas nombradas por su función (sitio, cuentas, pagos…), sin infraestructura, proveedores ni versiones.
- **Idiomas.** Rutas bajo `src/app/[lang]` con `es` y `en` (`src/i18n/config.ts`); `/` redirige según `Accept-Language` en `src/proxy.ts` (el antiguo middleware). Cada texto visible está en los dos idiomas: los de la interfaz en `src/i18n/dictionaries.ts`, los del contenido como `Localized<T>` (`{ es, en }`) y se eligen con `pick()`. Ningún texto de interfaz se escribe directo en un componente.
- **El diccionario tiene funciones**, así que no se pasa como prop de un Server Component a uno de cliente: el componente de cliente llama a `getDictionary(lang)`.
- **Estático por diseño.** Páginas, casos y PDF se generan en el build; la única parte dinámica es la redirección de idioma. Una ruta que dependa de la petición se justifica antes de agregarla. El PDF (`[lang]/cv.pdf/route.ts`) envuelve el render en una función `"use cache"` porque react-pdf lee la hora actual.
- **Sin servicios de pago.** El sitio no usa APIs con costo por uso (por eso se retiró el chat con IA, que sigue en el historial en `25daef5`). Nada nuevo que genere cobros sin que el usuario lo decida explícitamente.
- **URL pública:** `src/lib/site.ts` (`SITE_URL` o el dominio de producción de Vercel), fijada al compilar. Canonical, hreflang, sitemap, robots y JSON-LD salen de ahí.

## Estilos y diseño

- Tailwind es la única solución de estilos. Los colores son tokens en `src/app/globals.css` (`--paper`, `--ink`, `--muted`, `--rule`, `--accent`, `--lane-1…5`), con su versión oscura en `[data-theme="dark"]` y en `prefers-color-scheme`. No se escriben colores sueltos, salvo en el terminal, que se ve igual en los dos temas.
- Los colores de empresa (`--lane-n`) están validados para daltonismo y contraste en los dos modos. Si cambian, se validan de nuevo (skill `dataviz`) y se copian también a `LANE` en `src/lib/cv-document.tsx`.
- Tipografías: Martian Mono (`font-mono`, títulos y datos) y Hanken Grotesk (texto).
- Accesibilidad no es opcional: HTML semántico, foco visible (la regla global está en `@layer base` para que `outline-none` pueda anularla donde se pide), teclado en todo lo interactivo y `prefers-reduced-motion` respetado.
- Las transiciones entre páginas usan `<ViewTransition>` de React con `transitionTypes` (`nav-forward`, `nav-back`); el nombre de un proyecto se transforma entre la lista y su caso (`project-<id>`).

## TypeScript y componentes

- Evitar `any` y `unknown` (salvo al validar datos de fuera); preferir inferencia. Si los tipos no están claros, parar y preguntar.
- Componentes pequeños y de una sola responsabilidad; composición antes que configuración. Sin abstracciones prematuras: algo sube a `src/components` o `src/lib` cuando lo usa un segundo consumidor.
- Archivos en kebab-case (`command-palette.tsx`); `"use client"` solo donde hay interacción. Un componente que crece se divide en una carpeta propia (ver `src/components/command-palette/`: búsqueda pura, hook de datos y piezas de UI).
- Un archivo de componente solo exporta componentes (y tipos): constantes y funciones van en un módulo aparte (`career/graph-geometry.ts`, `i18n/locale-path.ts`), o Fast Refresh pierde el estado.
- Un falso positivo de React Doctor se confirma leyendo el código y la receta de la regla (`https://react.doctor/docs/rules/<regla>`), y se suprime solo en esa línea con `// react-doctor-disable-next-line <regla>` (o `{/* … */}` en JSX) más un comentario con el porqué. Nunca se apaga una regla para todo el proyecto.
- Next 16 conserva las rutas ocultas en el DOM con `<Activity>`: en pruebas de navegador un mismo elemento puede aparecer dos veces. No es un error.

## Privacidad

- `docs/CV*` es el CV fuente, con teléfono: está en `.gitignore` y nunca se versiona ni se copia a otro archivo.
- El teléfono no aparece en el sitio, el PDF ni el terminal. El correo público es `profile.email`.
- El repositorio es público: nada de claves, tokens ni datos de terceros.

## Commits, PR y versiones

- Rama por cambio desde `main` (`feat/…`, `fix/…`, `chore/…`); nunca push directo a `main`.
- Título del PR: `[portfolio] Descripción clara y concisa`. PR pequeños y enfocados; en el cuerpo, qué cambia, por qué y cómo se verificó.
- Antes de commitear: `pnpm lint`, `pnpm format:check`, `pnpm type-check` y `pnpm build`.
- Versiones: semver en `version` de `package.json`, subida en el mismo PR con `pnpm version <patch|minor|major> --no-git-tag-version`. Al mergear (merge commit, no squash), `release.yml` crea el tag `vX.Y.Z` y el GitHub Release. Detalle en `docs/publicar.md` y en el skill `release`.
- Antes de subir commits a una rama, comprobar que su PR no esté ya mergeado (`gh pr view`); si lo está, abrir una rama y un PR nuevos.

## Comportamiento del agente

- Si una petición no está clara, hacer preguntas concretas antes de ejecutar. Las tareas simples y bien definidas se ejecutan directamente.
- Cambios grandes (rediseños, secciones nuevas, cambios de arquitectura) requieren confirmar el entendimiento antes de actuar.
- No asumir requisitos implícitos ni inventar datos del CV: si falta información (fechas, tecnologías, resultados), se pide.
- Un cambio visual se verifica en el navegador, en claro y oscuro, escritorio y móvil, antes de darlo por terminado.
- Commit, push y PR solo cuando el usuario lo pide; el merge siempre lo hace el usuario.

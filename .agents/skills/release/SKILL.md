---
name: release
description: Publica una versión nueva del portafolio. Úsalo cuando el usuario pida subir la versión, publicar, sacar un release o preparar el PR que va a producción. Sube `version` en package.json según el tipo de cambio, abre el PR hacia main y explica qué pasa al mergear.
---

# Publicar una versión

El tag y el GitHub Release los crea `.github/workflows/release.yml` al mergear a `main`: lee `version` de `package.json` y, si `vX.Y.Z` no existe, lo crea con notas autogeneradas. Este skill solo prepara el PR. Guía completa: `docs/publicar.md`.

## Pasos

1. **Revisa qué entra.** `git log --oneline origin/main..HEAD` y el diff. Si hay cambios sin commitear, pregunta antes de seguir.
2. **Elige el incremento** con el usuario si no lo dijo:
   - `patch`: correcciones, textos, contenido del CV, ajustes de estilo.
   - `minor`: una sección, vista o comando nuevo.
   - `major`: rediseño o cambio de URLs públicas (rompe enlaces compartidos).
   - Sin versión: cambios que no se ven en el sitio (CI, docs, configuración de agentes). Al no subirla, `release.yml` no crea nada.
3. **Sube la versión sin crear tag local** (el workflow es el dueño del tag):
   ```bash
   pnpm version <patch|minor|major> --no-git-tag-version
   ```
   Commitea solo `package.json` con el mensaje `Bump version to X.Y.Z`.
4. **Verifica** lo mismo que CI: `pnpm lint`, `pnpm format:check`, `pnpm type-check`, `pnpm build`.
5. **Abre el PR** hacia `main` con título `[portfolio] Release vX.Y.Z` o, si es un cambio puntual, `[portfolio] <qué cambia>`. En el cuerpo: qué cambia, por qué y cómo se verificó.
6. **Al mergear** (merge commit, no squash, para que las notas listen los PR), Vercel publica `main` y `release.yml` crea el tag. Compruébalo con `gh release view vX.Y.Z`.

## Nunca

- `pnpm version` sin `--no-git-tag-version`: crea un tag local que compite con el del workflow.
- Crear o mover tags a mano, ni hacer push directo a `main`.
- Mergear el PR: lo decide el usuario.

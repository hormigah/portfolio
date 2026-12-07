# Publicar

Cómo llega un cambio del portafolio a producción, con su tag y su release generados automáticamente.

## Ambientes

| Rama    | Ambiente       | Quién despliega                                         |
| ------- | -------------- | ------------------------------------------------------- |
| Cada PR | Preview        | Integración de Git de Vercel (automático en cada push)  |
| `main`  | **Producción** | Integración de Git de Vercel (automático en cada merge) |

GitHub Actions no despliega: valida y crea el tag y el release.

## Automatizaciones

| Workflow                                                    | Se dispara en      | Qué hace                                                                                                           |
| ----------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| [`ci.yml`](../.github/workflows/ci.yml)                     | PR a `main`        | `lint`, `format:check`, `type-check` y `build` (job **Lint · Format · Types · Build**).                            |
| [`release.yml`](../.github/workflows/release.yml)           | Push a `main`      | Lee `version` de `package.json` y, si el tag `vX.Y.Z` no existe, crea el **tag y el GitHub Release**. Idempotente. |
| [`react-doctor.yml`](../.github/workflows/react-doctor.yml) | PR y push a `main` | Comenta en el PR los hallazgos nuevos de React Doctor. Solo avisa: nunca hace fallar el PR.                        |

```
feat/* ──(PR)──► main
   │               ├─ Vercel publica en producción
 preview           └─ release.yml crea el tag vX.Y.Z y el Release (si subió la versión)
```

## Paso a paso

### 1. Trabaja en una rama

```bash
git switch main && git pull
git switch -c feat/lo-que-cambia
```

Antes de commitear, lo mismo que CI:

```bash
pnpm lint && pnpm format:check && pnpm type-check && pnpm build
```

### 2. Sube la versión (si el cambio se ve en el sitio)

El tag sale de `version` en `package.json`. Súbela con la variante que **no** crea tag local (el workflow es el dueño del tag):

```bash
pnpm version patch --no-git-tag-version   # 0.1.0 → 0.1.1
```

| Incremento | Cuándo                                                                    |
| ---------- | ------------------------------------------------------------------------- |
| `patch`    | Correcciones, textos, contenido del CV, ajustes de estilo                 |
| `minor`    | Una sección, vista o comando nuevo                                        |
| `major`    | Rediseño o cambio de URLs públicas (rompe enlaces que ya se compartieron) |

Si el cambio no se ve en el sitio (CI, documentación, configuración de agentes), no subas la versión: `release.yml` no crea nada.

> No uses `pnpm version` sin `--no-git-tag-version`: crea un tag local que competiría con el del workflow.

### 3. Abre el PR hacia `main`

```bash
gh pr create --base main --title "[portfolio] Release v0.1.1" \
  --body "Cambios: …
Verificado: CI en verde y preview de Vercel revisado."
```

Revisa el preview de Vercel que aparece en el PR. **Mergea solo con CI en verde.**

### 4. Mergea

Con **merge commit** (no squash), para que las notas autogeneradas del release listen los PR. Al mergear, Vercel publica `main` y `release.yml` crea el tag.

### 5. Verifica

- El sitio de producción actualizado en Vercel.
- El release publicado: `gh release view v0.1.1` o **Releases** en GitHub.

## Recomendado en GitHub

- Protección de `main`: _Require a pull request_ y _Require status checks_ → **Lint · Format · Types · Build**.

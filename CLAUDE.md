# Portafolio de hormigah

Las reglas del proyecto viven en `AGENTS.md`, que también lee Codex. Si se agrega una restricción nueva, va allí, no aquí.

@AGENTS.md

## Solo para Claude Code

- Skills del proyecto en `.claude/skills/` (enlaces a `.agents/skills/`, compartidos con Codex): `release` para publicar una versión, `react-doctor` y `vercel-react-best-practices` para revisar componentes.
- Los comandos de verificación (`pnpm lint`, `format`, `type-check`, `build`, `react-doctor`) están permitidos en `.claude/settings.json`; los permisos personales van en `.claude/settings.local.json`, que no se versiona.

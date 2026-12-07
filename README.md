# hormigah · portfolio

Portafolio de Wilder Villarraga: la carrera contada como un `git log` interactivo,
en español e inglés.

- **Historial** como grafo de git (por empresa o por proyecto) con filtro por tecnología.
- **Casos de estudio** con transiciones de vista.
- **Stack**: evolución por año y empresa, o lista.
- **⌘K** paleta de comandos y **Ctrl+`** terminal (`help` para ver los comandos).
- **Pregúntale a mi CV**: chat con Claude que responde a partir del CV.
- **CV en PDF** generado de los mismos datos (`/es/cv.pdf`, `/en/cv.pdf`).

Todo el contenido sale de `src/content/` (empresas, roles, proyectos, tecnologías y perfil).

## Desarrollo

```bash
npm install
cp .env.example .env.local   # opcional: solo para el chat
npm run dev
```

Next.js 16 (App Router, Cache Components) · React 19 · Tailwind 4 · `@react-pdf/renderer` · `@anthropic-ai/sdk`.

## Despliegue en Vercel

1. En [vercel.com/new](https://vercel.com/new), importa el repositorio `hormigah/portfolio`.
   Vercel detecta Next.js; no hace falta cambiar el comando de build ni el directorio de salida.
2. En **Settings → Environment Variables** (Production y Preview):
   - `ANTHROPIC_API_KEY`: una clave de la [Claude Console](https://platform.claude.com).
   - `SITE_URL`: solo si usas un dominio propio, por ejemplo `https://hormigah.dev`.
3. Despliega. Cada PR genera un preview y cada merge a `main` publica en producción.
4. Si agregas un dominio propio, define `SITE_URL` y vuelve a desplegar:
   las URLs canónicas, el sitemap y robots se fijan al compilar.

### Antes de publicar el chat

- **Pon un tope de gasto** en la Claude Console. El chat usa `claude-opus-5-5`.
- **Límite por visitante**: 8 preguntas cada 10 minutos por IP, guardado en la memoria
  de cada instancia. Con varias instancias el límite es por instancia; para algo más
  estricto, usa un almacén compartido (por ejemplo Upstash Redis) o las reglas de
  rate limiting del firewall de Vercel sobre `/api/ask`.
- Sin `ANTHROPIC_API_KEY`, el chat responde "no disponible" y sugiere el correo.

## Rutas

| Ruta | Tipo |
| --- | --- |
| `/` | Redirige a `/es` o `/en` según el navegador |
| `/[lang]`, `/[lang]/projects/[slug]` | Estáticas |
| `/[lang]/cv.pdf` | Estática (PDF generado en el build) |
| `/api/ask` | Función (streaming, máx. 60 s) |
| `/sitemap.xml`, `/robots.txt` | Estáticas |

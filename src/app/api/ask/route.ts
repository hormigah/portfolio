import Anthropic from "@anthropic-ai/sdk";
import { hasLocale, type Locale } from "@/i18n/config";
import { ASK_CV_SYSTEM } from "@/lib/ask-cv-context";

/**
 * "Pregúntale a mi CV": recibe la conversación y devuelve la respuesta de
 * Claude como texto en streaming. Credenciales: ANTHROPIC_API_KEY en el
 * servidor (o `ant auth login` en desarrollo).
 */

/** Una respuesta corta tarda segundos; el tope evita funciones colgadas. */
export const maxDuration = 60;

const MODEL = "claude-opus-5-5";
const MAX_QUESTION_CHARS = 500;
const MAX_ANSWER_CHARS = 4000;
const MAX_MESSAGES = 10;

/** Límite simple por IP: 8 preguntas cada 10 minutos (en memoria, por instancia). */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((at) => now - at < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // no crecer sin límite
  return false;
}

/** Devuelve el cupo cuando la pregunta no llegó a Claude (sin clave, error del servicio…). */
function release(ip: string) {
  hits.get(ip)?.pop();
}

const REFUSAL: Record<Locale, string> = {
  es: "No puedo responder eso. Pregúntame por la experiencia, los proyectos o el stack de Wilder.",
  en: "I can't answer that. Ask me about Wilder's experience, projects or stack.",
};
const INTERRUPTED: Record<Locale, string> = {
  es: "\n\n(La respuesta se cortó. Intenta de nuevo.)",
  en: "\n\n(The answer was cut off. Please try again.)",
};

let client: Anthropic | null = null;

function parseBody(body: unknown): { lang: Locale; messages: Anthropic.Beta.BetaMessageParam[] } | null {
  if (!body || typeof body !== "object") return null;
  const { lang, messages } = body as { lang?: unknown; messages?: unknown };
  if (typeof lang !== "string" || !hasLocale(lang) || !Array.isArray(messages)) return null;
  const recent = messages.slice(-MAX_MESSAGES);
  if (!recent.length) return null;

  const clean: Anthropic.Beta.BetaMessageParam[] = [];
  for (const [i, m] of recent.entries()) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    const expected = (recent.length - 1 - i) % 2 === 0 ? "user" : "assistant";
    if (role !== expected || typeof content !== "string" || !content.trim()) return null;
    const limit = role === "user" ? MAX_QUESTION_CHARS : MAX_ANSWER_CHARS;
    if (content.length > limit) return null;
    clean.push({ role: expected, content });
  }
  // La conversación debe empezar con el visitante.
  if (clean[0].role !== "user") clean.shift();
  return clean.length ? { lang, messages: clean } : null;
}

export async function POST(request: Request) {
  // Solo desde este mismo sitio.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const parsed = parseBody(await request.json().catch(() => null));
  if (!parsed) return Response.json({ error: "bad_request" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let events: AsyncIterable<Anthropic.Beta.BetaRawMessageStreamEvent>;
  try {
    client ??= new Anthropic();
    events = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2048,
      stream: true,
      // Si la respuesta se rechaza por seguridad, el servidor reintenta con otro modelo.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      // Preguntas cortas sobre un perfil: poco razonamiento basta.
      output_config: { effort: "low" },
      system: [{ type: "text", text: ASK_CV_SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: parsed.messages,
    });
  } catch (error) {
    release(ip);
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "busy" }, { status: 429 });
    }
    if (error instanceof Anthropic.AuthenticationError || !(error instanceof Anthropic.APIError)) {
      // Sin credenciales o credenciales inválidas: el chat no está disponible.
      console.error("[ask] unavailable:", error instanceof Error ? error.message : error);
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
    console.error("[ask] API error:", error.status, error.message);
    return Response.json({ error: "upstream" }, { status: 502 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let stopReason: string | null = null;
      try {
        for await (const event of events) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          } else if (event.type === "message_delta") {
            stopReason = event.delta.stop_reason;
          }
        }
        if (stopReason === "refusal") controller.enqueue(encoder.encode(REFUSAL[parsed.lang]));
      } catch (error) {
        console.error("[ask] stream error:", error instanceof Error ? error.message : error);
        controller.enqueue(encoder.encode(INTERRUPTED[parsed.lang]));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

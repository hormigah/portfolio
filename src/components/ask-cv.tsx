"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ASK_CV, type AskCvDetail } from "@/lib/events";

type Message = { role: "user" | "assistant"; content: string };
type ErrorKind = "unavailable" | "rate_limited" | "busy" | "generic";

const MAX_CHARS = 500;

export function AskCv({ lang, email }: { lang: Locale; email: string }) {
  const t = getDictionary(lang).ask;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ErrorKind | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || pending || text.length > MAX_CHARS) return;

    const history: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError(null);
    setPending(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: history }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        const kind: ErrorKind =
          body.error === "unavailable" || body.error === "rate_limited" || body.error === "busy"
            ? body.error
            : "generic";
        setError(kind);
        setMessages(history.slice(0, -1)); // devuelve la pregunta al campo
        setInput(text);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: answer }]);
      }
    } catch (caught) {
      if ((caught as Error).name !== "AbortError") setError("generic");
    } finally {
      setPending(false);
      abortRef.current = null;
      // Si se detuvo antes de recibir texto, quita la burbuja vacía.
      setMessages((current) =>
        current.at(-1)?.role === "assistant" && !current.at(-1)?.content ? current.slice(0, -1) : current,
      );
    }
  };

  // Preguntas que llegan desde el terminal (`ask …`).
  const askRef = useRef(ask);
  useEffect(() => {
    askRef.current = ask;
  });
  useEffect(() => {
    const onAsk = (event: Event) => {
      const { question } = (event as CustomEvent<AskCvDetail>).detail;
      inputRef.current?.focus();
      void askRef.current(question);
    };
    window.addEventListener(ASK_CV, onAsk);
    return () => window.removeEventListener(ASK_CV, onAsk);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const errorText = error && t.errors[error](email);

  return (
    <div className="max-w-3xl">
      {messages.length === 0 ? (
        <div>
          <p className="mb-3 font-mono text-[0.68rem] tracking-wide text-muted uppercase">{t.suggestionsLabel}</p>
          <ul className="flex flex-wrap gap-2">
            {t.suggestions.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => ask(suggestion)}
                  className="rounded-full border border-rule bg-paper px-4 py-2 text-left text-sm transition-colors hover:border-ink"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol
          ref={listRef}
          aria-live="polite"
          aria-busy={pending}
          className="max-h-[28rem] space-y-5 overflow-y-auto rounded-2xl border border-rule bg-paper p-5"
        >
          {messages.map((message, index) => (
            <li key={index} className="grid grid-cols-[2.5rem_1fr] gap-3">
              <span
                className={`font-mono text-[0.68rem] leading-6 uppercase ${message.role === "user" ? "text-muted" : "text-accent"}`}
              >
                {message.role === "user" ? t.you : t.assistant}
              </span>
              <p
                className={`leading-relaxed whitespace-pre-wrap ${message.role === "user" ? "font-semibold" : "text-ink"}`}
              >
                {message.content || <span className="animate-pulse text-muted">{t.thinking}</span>}
              </p>
            </li>
          ))}
        </ol>
      )}

      <form
        className="mt-5 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(input);
        }}
      >
        <label className="sr-only" htmlFor="ask-cv-input">
          {t.inputLabel}
        </label>
        <input
          ref={inputRef}
          id="ask-cv-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t.placeholder}
          maxLength={MAX_CHARS}
          autoComplete="off"
          disabled={pending}
          className="h-12 min-w-0 flex-1 rounded-full border border-rule bg-paper px-5 text-sm transition-colors placeholder:text-muted focus:border-ink disabled:opacity-60"
        />
        {pending ? (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="h-12 rounded-full border border-ink px-6 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper"
          >
            {t.stop}
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="h-12 rounded-full bg-ink px-6 text-sm font-semibold text-paper transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-40"
          >
            {t.send}
          </button>
        )}
      </form>

      {errorText && (
        <p role="alert" className="mt-3 text-sm text-[var(--lane-2)]">
          {errorText}
        </p>
      )}
      <p className="mt-4 text-xs text-muted">{t.disclaimer}</p>
    </div>
  );
}

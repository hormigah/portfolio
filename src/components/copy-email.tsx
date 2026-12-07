"use client";

import { useEffect, useState } from "react";

type Props = { email: string; label: string; doneLabel: string };

export function CopyEmail({ email, label, doneLabel }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-full border border-ink px-6 py-3 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper"
    >
      <span aria-live="polite">{copied ? `${doneLabel} ✓` : label}</span>
    </button>
  );
}

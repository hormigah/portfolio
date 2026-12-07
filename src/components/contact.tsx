import { CopyEmail } from "@/components/copy-email";
import { profile } from "@/content/profile";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function Contact({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).contact;
  const links = [
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "GitHub", href: profile.links.github },
  ].filter((l) => l.href);

  return (
    <div className="max-w-3xl">
      <p className="font-mono text-xs text-muted sm:text-sm">
        <span aria-hidden className="text-accent">$ </span>
        {t.command}
      </p>
      <h2 id="contacto-titulo" className="mt-4 font-mono text-[clamp(2rem,6vw,3.5rem)] leading-none font-semibold tracking-[-0.03em]">
        {t.title}
      </h2>
      <p className="mt-6 text-lg leading-relaxed text-muted">{t.body}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={`mailto:${profile.email}`}
          className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5"
        >
          {t.email}
        </a>
        <CopyEmail email={profile.email} label={t.copy} doneLabel={t.copied} />
      </div>

      <p className="mt-8 font-mono text-sm">{profile.email}</p>
      <p className="mt-1 font-mono text-xs text-muted">{t.location}</p>

      {links.length > 0 && (
        <ul className="mt-6 flex gap-5 text-sm">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                {link.label} ↗
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

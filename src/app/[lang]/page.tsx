import { notFound } from "next/navigation";
import { Stack } from "@/components/career/stack";
import { Timeline } from "@/components/career/timeline";
import { AskCv } from "@/components/ask-cv";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { PageTransition } from "@/components/page-transition";
import { TerminalButton } from "@/components/terminal-button";
import { profile } from "@/content/profile";
import { tech, type TechId } from "@/content/tech";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { buildRows, buildSkills, buildStackEvolution, careerFacts } from "@/lib/career";

const techLabels = Object.fromEntries(
  Object.entries(tech).map(([id, t]) => [id, t.label]),
) as Record<TechId, string>;

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const t = getDictionary(lang);
  const rows = { companies: buildRows("companies", lang), projects: buildRows("projects", lang) };
  const skills = buildSkills(lang);
  const range = { from: careerFacts().firstJob, to: profile.asOfYear };

  return (
    <main id="contenido">
      <PageTransition>
        <Hero lang={lang} />

        <section id="historial" aria-labelledby="historial-titulo" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <SectionHeading id="historial-titulo" title={t.history.title} intro={t.history.intro} />
          <Timeline lang={lang} rows={rows} techLabels={techLabels} />
        </section>

        <section id="stack" aria-labelledby="stack-titulo" className="border-t border-rule bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <SectionHeading id="stack-titulo" title={t.stack.title} intro={t.stack.intro} />
            <Stack lang={lang} groups={skills} range={range} evolution={buildStackEvolution(lang)} />
          </div>
        </section>

        <section id="pregunta" aria-labelledby="pregunta-titulo" className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <p className="mb-4 font-mono text-xs text-muted sm:text-sm">
              <span aria-hidden className="text-accent">$ </span>
              {t.ask.command}
            </p>
            <SectionHeading id="pregunta-titulo" title={t.ask.title} intro={t.ask.intro} />
            <AskCv lang={lang} email={profile.email} />
          </div>
        </section>

        <section id="contacto" aria-labelledby="contacto-titulo" className="dot-grid border-t border-rule">
          <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
            <Contact lang={lang} />
          </div>
        </section>

        <footer className="border-t border-rule">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8">
            <p className="font-mono text-xs text-muted">{t.footer}</p>
            <TerminalButton label={t.terminal.footerHint} />
          </div>
        </footer>
      </PageTransition>
    </main>
  );
}

function SectionHeading({ id, title, intro }: { id: string; title: string; intro: string }) {
  return (
    <header className="mb-10 max-w-2xl">
      <h2 id={id} className="font-mono text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-muted">{intro}</p>
    </header>
  );
}

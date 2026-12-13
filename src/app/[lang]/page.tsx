import { notFound } from 'next/navigation';
import { Stack } from '@/components/career/stack';
import { Timeline } from '@/components/career/timeline';
import { Contact } from '@/components/contact';
import { Hero } from '@/components/hero';
import { PageTransition } from '@/components/page-transition';
import { ProjectGrid } from '@/components/project-grid';
import { TerminalButton } from '@/components/terminal-button';
import { profile, socialLinks } from '@/content/profile';
import { tech, type TechId } from '@/content/tech';
import { hasLocale, pick } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import {
  buildProjectCards,
  buildRows,
  buildSkills,
  buildStackEvolution,
  careerFacts,
} from '@/lib/career';
import { siteUrl } from '@/lib/site';

const techLabels = Object.fromEntries(
  Object.entries(tech).map(([id, t]) => [id, t.label])
) as Record<TechId, string>;

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const t = getDictionary(lang);
  const rows = { companies: buildRows('companies', lang), projects: buildRows('projects', lang) };
  const skills = buildSkills(lang);
  const range = { from: careerFacts().firstJob, to: profile.asOfYear };

  // Datos estructurados: quién es y qué perfiles le pertenecen (sameAs).
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    alternateName: profile.handle,
    jobTitle: pick(profile.role, lang),
    email: `mailto:${profile.email}`,
    url: `${siteUrl}/${lang}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Bogotá', addressCountry: 'CO' },
    sameAs: socialLinks.map((link) => link.url),
  };

  return (
    <main id="contenido">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />
      <PageTransition>
        <Hero lang={lang} />

        <section
          id="historial"
          aria-labelledby="historial-titulo"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8"
        >
          <SectionHeading id="historial-titulo" title={t.history.title} intro={t.history.intro} />
          <Timeline lang={lang} rows={rows} techLabels={techLabels} />
        </section>

        <section id="proyectos" aria-labelledby="proyectos-titulo" className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <SectionHeading
              id="proyectos-titulo"
              title={t.projects.title}
              intro={t.projects.intro}
            />
            <ProjectGrid lang={lang} cards={buildProjectCards(lang)} />
          </div>
        </section>

        <section
          id="stack"
          aria-labelledby="stack-titulo"
          className="border-t border-rule bg-surface"
        >
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <SectionHeading id="stack-titulo" title={t.stack.title} intro={t.stack.intro} />
            <Stack
              lang={lang}
              groups={skills}
              range={range}
              evolution={buildStackEvolution(lang)}
            />
          </div>
        </section>

        <section
          id="contacto"
          aria-labelledby="contacto-titulo"
          className="dot-grid border-t border-rule"
        >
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

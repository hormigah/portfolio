import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { laneColor } from '@/components/career/graph-geometry';
import { ProjectName } from '@/components/career/project-name';
import { Architecture } from '@/components/case-study/architecture';
import { CaseTechTags } from '@/components/case-study/case-tech-tags';
import { Gallery } from '@/components/case-study/gallery';
import { SystemMap } from '@/components/case-study/system-map';
import { PageTransition } from '@/components/page-transition';
import { tech } from '@/content/tech';
import { hasLocale, locales, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { buildCaseStudy, projectIndex } from '@/lib/career';

export function generateStaticParams() {
  return projectIndex().map(({ project }) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/projects/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const data = buildCaseStudy(slug, lang);
  if (!data) return {};
  return {
    title: getDictionary(lang).project.metaTitle(data.name),
    description: data.summary,
    alternates: {
      canonical: `/${lang}/projects/${slug}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/projects/${slug}`])),
    },
  };
}

export default async function ProjectPage({ params }: PageProps<'/[lang]/projects/[slug]'>) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const data = buildCaseStudy(slug, lang);
  if (!data) notFound();

  const t = getDictionary(lang).project;
  const color = laneColor(data.lane);

  return (
    <main id="contenido">
      <PageTransition>
        <article className="mx-auto max-w-6xl px-5 pt-10 pb-24 sm:px-8">
          <Link
            href={`/${lang}#historial`}
            transitionTypes={['nav-back']}
            className="font-mono text-xs text-muted transition-colors hover:text-ink"
          >
            ← {t.back}
          </Link>

          <header className="mt-12 max-w-4xl">
            <p className="font-mono text-xs text-muted">
              {data.hash} · feat(<span style={{ color }}>{data.branch}</span>)
            </p>
            <h1 className="mt-3 font-mono text-[clamp(1.9rem,7vw,4.25rem)] leading-[1.02] font-semibold tracking-[-0.04em] break-words">
              <ProjectName id={data.id}>{data.name}</ProjectName>
            </h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted">{data.summary}</p>
            {data.url && (
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5"
              >
                {t.visit} ↗
              </a>
            )}
          </header>

          {data.gallery && (
            <div className="mt-16">
              <Section title={t.gallery.title}>
                <Gallery lang={lang} items={data.gallery} />
              </Section>
            </div>
          )}

          <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="space-y-14">
              {data.challenge && (
                <Section title={t.challenge}>
                  <p className="max-w-prose text-lg leading-relaxed">{data.challenge}</p>
                </Section>
              )}

              {data.system && (
                <Section title={t.architecture}>
                  <SystemMap
                    core={data.system.core}
                    parts={data.system.parts}
                    lane={data.lane}
                    label={t.systemLabel(data.name)}
                  />
                </Section>
              )}

              {data.architecture && (
                <Section title={t.architecture}>
                  <Architecture
                    steps={data.architecture}
                    lane={data.lane}
                    label={`${t.architecture}: ${data.name}`}
                  />
                </Section>
              )}

              {data.contributions && (
                <Section title={t.contributions}>
                  <Bullets items={data.contributions} color={color} />
                </Section>
              )}

              <Section title={t.inRole(data.roleTitle, data.company)}>
                <Bullets items={data.roleHighlights} color={color} />
              </Section>

              {data.results && (
                <Section title={t.results}>
                  <Bullets items={data.results} color={color} />
                </Section>
              )}
            </div>

            <aside className="self-start border-t border-rule pt-8 lg:sticky lg:top-24 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <dl className="space-y-6 text-sm">
                <Fact term={t.company}>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2 rounded-full" style={{ background: color }} />
                    {data.company}
                  </span>
                </Fact>
                <Fact term={t.role}>{data.roleTitle}</Fact>
                {data.projectRole && <Fact term={t.projectRole}>{data.projectRole}</Fact>}
                <Fact term={t.period}>
                  {data.period}
                  <span className="block font-mono text-xs text-muted">{data.duration}</span>
                </Fact>
                {data.tech.length > 0 && (
                  <Fact term={t.stack}>
                    <CaseTechTags
                      lang={lang}
                      items={data.tech.map((id) => ({ id, label: tech[id].label }))}
                    />
                  </Fact>
                )}
              </dl>
            </aside>
          </div>

          <nav
            aria-label={t.pagerLabel}
            className="mt-24 grid grid-cols-2 gap-6 border-t border-rule pt-8"
          >
            {data.prev ? (
              <Pager lang={lang} project={data.prev} label={t.newer} direction="nav-back" />
            ) : (
              <span />
            )}
            {data.next && (
              <Pager lang={lang} project={data.next} label={t.older} direction="nav-forward" />
            )}
          </nav>
        </article>
      </PageTransition>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 border-b border-ink pb-2 font-mono text-xs tracking-wide uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Bullets({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className="max-w-prose space-y-2.5 text-[1.05rem] leading-relaxed">
      {items.map((item) => (
        <li key={item} className="relative pl-6">
          <span
            aria-hidden
            className="absolute top-[0.75em] left-0 h-0.5 w-3"
            style={{ background: color }}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mb-1.5 font-mono text-[0.68rem] tracking-wide text-muted uppercase">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Pager({
  lang,
  project,
  label,
  direction,
}: {
  lang: Locale;
  project: { id: string; name: string };
  label: string;
  direction: 'nav-forward' | 'nav-back';
}) {
  const forward = direction === 'nav-forward';
  return (
    <Link
      href={`/${lang}/projects/${project.id}`}
      transitionTypes={[direction]}
      className={`group block ${forward ? 'text-right' : ''}`}
    >
      <span className="font-mono text-xs text-muted">{forward ? `${label} →` : `← ${label}`}</span>
      <span className="mt-1 block font-semibold underline decoration-rule underline-offset-4 transition-colors group-hover:decoration-ink">
        {project.name}
      </span>
    </Link>
  );
}

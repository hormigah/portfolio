import { Ant } from '@/components/ant';
import { profile } from '@/content/profile';
import { pick, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { careerFacts } from '@/lib/career';

const TRAIL_ANTS = 7;
const TRAIL_SECONDS = 26;

export function Hero({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const facts = t.hero.facts(careerFacts());

  return (
    <section className="dot-grid border-b border-rule">
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-16 sm:px-8 sm:pt-28">
        <p className="font-mono text-xs text-muted sm:text-sm">
          <span aria-hidden className="text-accent">
            ${' '}
          </span>
          {t.hero.command}
        </p>

        <h1 className="mt-6 font-mono text-[clamp(2.6rem,9vw,6rem)] leading-[0.95] font-semibold tracking-[-0.04em]">
          Wilder
          <br />
          Villarraga
        </h1>

        <p className="mt-8 text-xl font-semibold sm:text-2xl">{pick(profile.role, lang)}</p>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{t.hero.lead}</p>

        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted">
          {facts.map((fact) => (
            <li key={fact} className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 rounded-full bg-ink" />
              {fact}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <a
            href="#historial"
            className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper transition-transform hover:-translate-y-0.5"
          >
            {t.hero.cta} ↓
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="rounded-full border border-ink px-6 py-3 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper"
          >
            {t.hero.ctaSecondary}
          </a>
        </div>
      </div>

      {/* Sendero de hormigas camino al historial. */}
      <div aria-hidden className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="ant-trail relative h-8 overflow-hidden border-b-2 border-dotted border-ink/40">
          {Array.from({ length: TRAIL_ANTS }, (_, i) => (
            <div
              key={i}
              className="ant-walker absolute bottom-1 left-full h-6 w-[18px] text-ink"
              style={
                {
                  '--duration': `${TRAIL_SECONDS}s`,
                  '--delay': `${-(i * TRAIL_SECONDS) / TRAIL_ANTS}s`,
                } as React.CSSProperties
              }
            >
              <Ant className="size-full" rotate={-90} moving />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

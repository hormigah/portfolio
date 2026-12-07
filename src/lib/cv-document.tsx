import 'server-only';
// Falso positivo de React Doctor: react-pdf solo corre en el servidor, al generar
// /[lang]/cv.pdf en el build; `server-only` hace fallar el build si llega al cliente.
// react-doctor-disable-next-line react-doctor/prefer-dynamic-import
import { Document, Font, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { profile, socialLinks } from '@/content/profile';
import { pick, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { buildCv, careerFacts } from '@/lib/career';

// Sin partir palabras con guiones: el CV se lee mejor con líneas completas.
Font.registerHyphenationCallback((word) => [word]);

/** Mismos colores de rama que el modo claro del sitio (globals.css). */
const LANE: Record<number, string> = {
  1: '#2747e0',
  2: '#d2366b',
  3: '#b07a00',
  4: '#00968a',
  5: '#7a4ce0',
};

const INK = '#121720';
const MUTED = '#586170';
const RULE = '#d3d9e0';

const s = StyleSheet.create({
  page: {
    paddingTop: 44,
    paddingBottom: 52,
    paddingHorizontal: 48,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.45,
    color: INK,
  },
  command: { fontFamily: 'Courier', fontSize: 8.5, color: MUTED },
  name: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 26,
    lineHeight: 1.15,
    letterSpacing: -0.6,
    marginTop: 8,
  },
  role: { fontFamily: 'Helvetica-Bold', fontSize: 12, lineHeight: 1.3, marginTop: 4 },
  contact: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
    fontFamily: 'Courier',
    fontSize: 8.5,
    color: MUTED,
  },
  lead: { marginTop: 12, fontSize: 10, color: MUTED, maxWidth: 440 },
  facts: { marginTop: 8, fontFamily: 'Courier', fontSize: 8.5, color: MUTED },

  section: { marginTop: 22 },
  sectionTitle: {
    fontFamily: 'Courier-Bold',
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: INK,
    marginBottom: 10,
  },

  role_: { flexDirection: 'row', marginBottom: 12 },
  rail: { width: 3, borderRadius: 2, marginRight: 10 },
  roleBody: { flex: 1 },
  roleHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  roleTitle: { fontFamily: 'Helvetica-Bold', fontSize: 10.5 },
  company: { fontFamily: 'Helvetica', color: MUTED },
  period: { fontFamily: 'Courier', fontSize: 8, color: MUTED },
  bullet: { flexDirection: 'row', marginTop: 2 },
  bulletMark: { width: 14, color: MUTED },
  bulletText: { flex: 1 },
  meta: { marginTop: 4, fontFamily: 'Courier', fontSize: 7.5, color: MUTED },

  twoCols: { flexDirection: 'row', gap: 24 },
  col: { flex: 1 },
  eduItem: { marginBottom: 6 },
  eduTitle: { fontFamily: 'Helvetica-Bold' },
  skillGroup: { marginBottom: 8 },
  skillLabel: { fontFamily: 'Courier-Bold', fontSize: 8, marginBottom: 2 },
  skillLine: { fontSize: 9, color: INK },

  footer: {
    position: 'absolute',
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontFamily: 'Courier',
    fontSize: 7.5,
    color: MUTED,
    borderTopWidth: 0.5,
    borderTopColor: RULE,
    paddingTop: 6,
  },
});

export function CvDocument({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const cv = buildCv(lang);
  const facts = t.hero.facts(careerFacts());

  return (
    <Document
      title={`${profile.name} · CV`}
      author={profile.fullName}
      subject={pick(profile.role, lang)}
      language={lang}
    >
      <Page size="A4" style={s.page}>
        <Text style={s.command}>$ {t.hero.command}</Text>
        <Text style={s.name}>{profile.fullName}</Text>
        <Text style={s.role}>{pick(profile.role, lang)}</Text>
        <View style={s.contact}>
          <Link src={`mailto:${profile.email}`} style={{ color: MUTED, textDecoration: 'none' }}>
            {profile.email}
          </Link>
          <Text>{profile.location}</Text>
          {/* La URL visible, para que también sirva en papel. */}
          {socialLinks.map((link) => (
            <Link key={link.id} src={link.url} style={{ color: MUTED, textDecoration: 'none' }}>
              {link.display}
            </Link>
          ))}
        </View>
        <Text style={s.lead}>{t.hero.lead}</Text>
        <Text style={s.facts}>{facts.join('  ·  ')}</Text>

        <View style={s.section}>
          <Text style={s.sectionTitle}>{t.cv.experience}</Text>
          {cv.roles.map((role) => (
            <View key={role.id} style={s.role_} wrap={false}>
              <View style={[s.rail, { backgroundColor: LANE[role.lane] }]} />
              <View style={s.roleBody}>
                <View style={s.roleHead}>
                  <Text style={s.roleTitle}>
                    {role.title} <Text style={s.company}>· {role.company}</Text>
                  </Text>
                  <Text style={s.period}>
                    {role.period} · {role.duration}
                  </Text>
                </View>
                {role.highlights.map((h) => (
                  <View key={h} style={s.bullet}>
                    <Text style={[s.bulletMark, { color: LANE[role.lane] }]}>—</Text>
                    <Text style={s.bulletText}>{h}</Text>
                  </View>
                ))}
                {role.projects.length > 0 && (
                  <Text style={s.meta}>
                    {t.cv.projects}: {role.projects.map((p) => p.name).join(', ')}
                  </Text>
                )}
                <Text style={s.meta}>{role.tech.join(' · ')}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[s.section, s.twoCols]} wrap={false}>
          <View style={s.col}>
            <Text style={s.sectionTitle}>{t.cv.education}</Text>
            {cv.education.map((e) => (
              <View key={e.title} style={s.eduItem}>
                <Text style={s.eduTitle}>{e.title}</Text>
                <Text style={{ color: MUTED }}>
                  {e.place} · {e.year}
                </Text>
              </View>
            ))}
          </View>
          <View style={s.col}>
            <Text style={s.sectionTitle}>{t.cv.skills}</Text>
            {cv.skills.map((group) => (
              <View key={group.id} style={s.skillGroup}>
                <Text style={s.skillLabel}>{group.label}</Text>
                <Text style={s.skillLine}>
                  {group.items
                    .map((item) => `${item.label} (${t.cv.since(item.since)})`)
                    .join(', ')}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.footer} fixed>
          <Text>{t.cv.footer}</Text>
          <Text render={({ pageNumber, totalPages }) => t.cv.page(pageNumber, totalPages)} />
        </View>
      </Page>
    </Document>
  );
}

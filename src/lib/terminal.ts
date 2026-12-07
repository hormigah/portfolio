import { companies } from '@/content/experience';
import { profile, socialLinks } from '@/content/profile';
import { tech as techCatalog } from '@/content/tech';
import { pick, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { buildCaseStudy, buildCv, buildRows, buildSkills, projectIndex } from '@/lib/career';

/**
 * "Sistema de archivos" de solo lectura del modo terminal, armado con los
 * mismos datos del sitio. Todo es texto plano: el cliente solo lo imprime.
 */
export function buildTerminalData(lang: Locale) {
  const t = getDictionary(lang);
  const cv = buildCv(lang);
  const files: Record<string, string[]> = {};

  const experience = cv.roles.map((role) => {
    const name = `${role.id}.md`;
    files[`experience/${name}`] = [
      `# ${role.title} · ${role.company}`,
      `${role.period} (${role.duration}) · ${role.city}`,
      '',
      ...role.highlights.map((h) => `- ${h}`),
      '',
      ...(role.projects.length
        ? [`${t.cv.projects}: ${role.projects.map((p) => p.name).join(', ')}`]
        : []),
      `stack: ${role.tech.join(', ')}`,
    ];
    return { name, title: `${role.title} · ${role.company} (${role.period})` };
  });

  const projects = projectIndex().map(({ project }) => {
    const data = buildCaseStudy(project.id, lang)!;
    const name = `${project.id}.md`;
    files[`projects/${name}`] = [
      `# ${data.name}`,
      data.summary,
      '',
      `${data.roleTitle} · ${data.company} (${data.period})`,
      ...(data.url ? [data.url] : []),
      ...(data.tech.length
        ? [`stack: ${data.tech.map((id) => techCatalog[id].label).join(', ')}`]
        : []),
      '',
      `→ open projects/${name}`,
    ];
    return { name, id: project.id, title: data.name };
  });

  files['stack.txt'] = buildSkills(lang).flatMap((group) => [
    `${group.label}:`,
    `  ${group.items.map((item) => `${item.label} (${t.stack.since(item.since)})`).join(', ')}`,
  ]);

  files['contact.txt'] = [
    profile.email,
    ...socialLinks.map((link) => `${link.label.padEnd(9)} ${link.url}`),
    t.contact.location,
    '',
    `→ open linkedin · open github · sudo hire-me`,
  ];

  const gitLog = buildRows('companies', lang).map((row) => {
    switch (row.kind) {
      case 'head':
        return `${row.hash} (HEAD -> main) ${t.history.head}`;
      case 'merge':
        return `${row.hash} ${t.history.merge(row.branch)}`;
      case 'branch':
        return `${row.hash} checkout -b ${row.branch}`;
      case 'role':
        return `${row.hash} feat(${row.branch}): ${row.title} · ${row.company}`;
      case 'tag':
        return `${row.hash} (tag: ${row.tag}) ${row.title}`;
      case 'project':
        return `${row.hash} feat(${row.branch}): ${row.name}`;
    }
  });

  return {
    whoami: [
      `${profile.fullName} (@${profile.handle})`,
      pick(profile.role, lang),
      `${profile.location} · ${profile.timezone}`,
      profile.email,
    ],
    experience,
    projects,
    files,
    gitLog,
    branches: ['main', ...Object.values(companies).map((c) => c.branch)],
    social: socialLinks.map(({ id, label, url }) => ({ id, label, url })),
    techs: buildSkills(lang).flatMap((g) => g.items.map((i) => ({ id: i.id, label: i.label }))),
  };
}

export type TerminalData = ReturnType<typeof buildTerminalData>;

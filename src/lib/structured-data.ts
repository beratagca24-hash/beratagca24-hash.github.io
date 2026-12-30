/** Arama motorlarına verilen schema.org kayıtları (FR-09). Yalnızca sayfada görünen bilgiler girer. */
import type { Project } from './content';
import type { Profile } from './profile-schema';

export type StructuredData = Record<string, unknown> & { '@type': string };

export function personData(profile: Profile, url: string): StructuredData {
  const { name, summary, github, linkedin, education } = profile;
  const toSchool = (entry: (typeof education)[number]) => ({
    '@type': 'EducationalOrganization',
    name: entry.school,
  });
  const current = education.filter(({ endedAt }) => !endedAt).map(toSchool);
  const completed = education.filter(({ endedAt }) => endedAt).map(toSchool);
  return {
    '@type': 'Person',
    name,
    description: summary,
    url,
    sameAs: [github, linkedin].filter((link) => link !== undefined),
    ...(current.length > 0 && { affiliation: current }),
    ...(completed.length > 0 && { alumniOf: completed }),
  };
}

type ProjectFacts = Pick<
  Project['data'],
  'title' | 'summary' | 'startedAt' | 'endedAt' | 'links' | 'evidence'
>;

export function projectData(
  project: ProjectFacts,
  { url, author, keywords }: { url: string; author: string; keywords: string[] },
): StructuredData {
  const { title, summary, startedAt, endedAt, links, evidence } = project;
  const sameAs = [links.repo, links.demo, evidence].filter((link) => link !== undefined);
  return {
    '@type': 'CreativeWork',
    name: title,
    description: summary,
    url,
    author: { '@type': 'Person', name: author },
    keywords,
    inLanguage: 'tr',
    temporalCoverage: `${startedAt}/${endedAt ?? '..'}`,
    ...(sameAs.length > 0 && { sameAs }),
  };
}

/** `<` kaçışı, metindeki "</script>" ifadesinin etiketi kapatmasını önler. */
export function serializeStructuredData(data: StructuredData): string {
  return JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c');
}

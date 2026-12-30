import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { competitionSchema, projectSchema } from '../../src/lib/content-schema';

// Görsel ve başvuru şemalarını Astro sağlar, burada yalnızca bizim kurallarımız denenir.
type ProjectArguments = Parameters<typeof projectSchema>;
type CompetitionArguments = Parameters<typeof competitionSchema>;
const image = z.string() as unknown as ProjectArguments[0];
const skill = z.string() as unknown as ProjectArguments[1];
const projectRef = z.string() as unknown as CompetitionArguments[2];

const projects = projectSchema(image, skill);
const competitions = competitionSchema(image, skill, projectRef);

const software = {
  draft: false,
  type: 'yazilim',
  title: 'Proje',
  summary: 'Özet',
  role: 'Geliştirici',
  status: 'tamamlandi',
  startedAt: '2025-02',
  skills: ['csharp'],
  cover: { src: 'kapak.png', alt: 'Kapak' },
};
const research = {
  ...software,
  type: 'arastirma',
  status: 'gelistiriliyor',
  program: 'TÜBİTAK 2209-A',
  evidence: 'https://example.com/kabul',
};
const competition = {
  draft: false,
  title: 'Yarışma',
  summary: 'Özet',
  role: 'Geliştirici',
  organizer: 'Kurum',
  date: '2025-05',
  team: 3,
  result: 'finalist',
  evidence: 'https://example.com/sonuc',
  skills: ['csharp'],
};

/** Reddedilen alanların yolları, geçerli içerikte boş dizi. */
function rejected(schema: typeof projects | typeof competitions, data: unknown): string[] {
  const result = schema.safeParse(data);
  return result.success ? [] : result.error.issues.map(({ path }) => path.join('.'));
}

describe('proje şeması', () => {
  it('geçerli yazılım ve araştırma projesini kabul eder', () => {
    expect(rejected(projects, software)).toEqual([]);
    expect(rejected(projects, research)).toEqual([]);
  });

  it('draft yazılmamışsa içeriği taslak sayar', () => {
    expect(projects.parse({ title: 'Eksik' })).toMatchObject({ title: 'Eksik', draft: true });
  });

  it('projenin rengi yazılmamışsa gri, tanımsızsa hatadır', () => {
    expect(projects.parse(software)).toMatchObject({ tone: 'gri' });
    expect(rejected(projects, { ...software, tone: 'pembe' })).toEqual(['tone']);
  });

  it('eksik alanlı içeriğin yayınlanmasını reddeder', () => {
    expect(rejected(projects, { draft: false, title: 'Eksik' })).toEqual(
      expect.arrayContaining(['type', 'summary', 'role', 'status', 'startedAt', 'skills']),
    );
  });

  it.each([
    ['bitişi başlangıçtan önce', { ...software, endedAt: '2025-01' }, 'endedAt'],
    ['geçersiz ay', { ...software, startedAt: '2025-13' }, 'startedAt'],
    [
      'https olmayan bağlantı',
      { ...software, links: { repo: 'http://example.com' } },
      'links.repo',
    ],
    ['boş alternatif metin', { ...software, cover: { src: 'a.png', alt: ' ' } }, 'cover.alt'],
    ['180 karakteri aşan özet', { ...software, summary: 'a'.repeat(181) }, 'summary'],
    ['yeteneksiz proje', { ...software, skills: [] }, 'skills'],
    ['başvuru durumunda yazılım', { ...software, status: 'basvuru' }, 'status'],
    ['programı yazılmamış araştırma', { ...research, program: undefined }, 'program'],
    ['kanıtsız kabul iddiası', { ...research, evidence: undefined }, 'evidence'],
  ])('reddeder: %s', (_name, data, field) => {
    expect(rejected(projects, data)).toEqual([field]);
  });

  it('yazım hatalı alanı reddeder', () => {
    expect(projects.safeParse({ ...software, satus: 'arsiv' }).success).toBe(false);
    expect(projects.safeParse({ title: 'Taslak', satus: 'arsiv' }).success).toBe(false);
  });

  it('başvuru aşamasındaki araştırmadan kanıt istemez', () => {
    expect(rejected(projects, { ...research, status: 'basvuru', evidence: undefined })).toEqual([]);
  });
});

describe('yarışma şeması', () => {
  it('kanıtlı dereceyi ve kanıtsız katılımı kabul eder', () => {
    expect(rejected(competitions, competition)).toEqual([]);
    expect(
      rejected(competitions, { ...competition, result: 'katilim', evidence: undefined }),
    ).toEqual([]);
  });

  it('kanıtsız dereceyi reddeder', () => {
    expect(rejected(competitions, { ...competition, evidence: undefined })).toEqual(['evidence']);
  });

  it('sıfır kişilik ekibi reddeder', () => {
    expect(rejected(competitions, { ...competition, team: 0 })).toEqual(['team']);
  });
});

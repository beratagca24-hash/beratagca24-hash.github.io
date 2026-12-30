import type { reference, SchemaContext } from 'astro:content';
import { z } from 'astro/zod';
import { httpsUrl, text, yearMonth } from './schema-fields';

export const projectTypes = ['yazilim', 'arastirma'] as const;
export const projectStatuses = [
  'basvuru',
  'gelistiriliyor',
  'kullanimda',
  'tamamlandi',
  'arsiv',
] as const;
/** Proje afişinin ve sayfa başlığının rengi; değerleri src/styles/tokens.css içindedir. */
export const tones = ['gri', 'mor', 'mavi', 'yesil', 'kiremit'] as const;
export const competitionResults = [
  'birincilik',
  'ikincilik',
  'ucunculuk',
  'ozel-odul',
  'finalist',
  'katilim',
] as const;
export const skillGroups = [
  'dil',
  'backend',
  'masaustu-mobil',
  'frontend',
  'veritabani',
  'arac',
  'yaklasim',
  'donanim',
] as const;

type ImageSchema = ReturnType<SchemaContext['image']>;
type SkillReference = ReturnType<typeof reference<'skills'>>;
type ProjectReference = ReturnType<typeof reference<'projects'>>;

/** `draft` yazılmamış içerik taslaktır (BR-03). */
const draftByDefault = (data: unknown): unknown =>
  typeof data === 'object' && data !== null ? { draft: true, ...data } : data;

const commonShape = (image: ImageSchema, skill: SkillReference) => ({
  title: text,
  summary: text.max(180),
  role: text,
  skills: z.array(skill).min(1),
  cover: z.strictObject({ src: image, alt: text }).optional(),
  evidence: httpsUrl.optional(),
});

/** Taslakta yalnızca başlık zorunludur, yayındaki içerikte bütün kurallar geçerlidir. */
export function projectSchema(image: ImageSchema, skill: SkillReference) {
  const shape = {
    ...commonShape(image, skill),
    type: z.enum(projectTypes),
    status: z.enum(projectStatuses),
    program: text.optional(),
    startedAt: yearMonth,
    endedAt: yearMonth.optional(),
    links: z.strictObject({ repo: httpsUrl.optional(), demo: httpsUrl.optional() }).default({}),
    tone: z.enum(tones).default('gri'),
    featured: z.boolean().default(false),
    order: z.number().int().default(0),
  };

  const published = z
    .strictObject({ ...shape, draft: z.literal(false) })
    .superRefine((project, context) => {
      const reject = (field: string, message: string) => {
        context.addIssue({ code: 'custom', path: [field], message });
      };
      if (project.endedAt && project.endedAt < project.startedAt) {
        reject('endedAt', 'Bitiş tarihi başlangıçtan önce olamaz');
      }
      if (project.type === 'yazilim' && project.status === 'basvuru') {
        reject('status', 'Başvuru durumu yalnızca araştırma projesinde kullanılır');
      }
      if (project.type === 'arastirma' && !project.program) {
        reject('program', 'Araştırma projesi destek programını yazmalı');
      }
      if (project.type === 'arastirma' && project.status !== 'basvuru' && !project.evidence) {
        reject('evidence', 'Kabul edilmiş araştırma projesi kanıt bağlantısı ister (BR-04)');
      }
    });
  const draft = z
    .strictObject(shape)
    .partial()
    .extend({ title: text, draft: z.literal(true) });

  return z.preprocess(draftByDefault, z.discriminatedUnion('draft', [published, draft]));
}

export function competitionSchema(
  image: ImageSchema,
  skill: SkillReference,
  project: ProjectReference,
) {
  const shape = {
    ...commonShape(image, skill),
    organizer: text,
    date: yearMonth,
    team: z.number().int().min(1),
    result: z.enum(competitionResults),
    project: project.optional(),
  };

  const published = z
    .strictObject({ ...shape, draft: z.literal(false) })
    .superRefine((competition, context) => {
      if (competition.result !== 'katilim' && !competition.evidence) {
        context.addIssue({
          code: 'custom',
          path: ['evidence'],
          message: 'Derece iddiası kanıt bağlantısı ister (BR-04)',
        });
      }
    });
  const draft = z
    .strictObject(shape)
    .partial()
    .extend({ title: text, draft: z.literal(true) });

  return z.preprocess(draftByDefault, z.discriminatedUnion('draft', [published, draft]));
}

export const skillSchema = z.strictObject({
  id: text, // file() yükleyicisi kimliği veri içinde de iletir
  name: text,
  group: z.enum(skillGroups),
});

import { z } from 'astro/zod';
import { isBefore } from './dates';
import { httpsUrl, partialDate, text } from './schema-fields';

/** Kurum logosu: src/assets/kurumlar altındaki dosyanın uzantısız adı. */
const logo = text.optional();

const education = z
  .strictObject({
    school: text,
    program: text,
    logo,
    startedAt: partialDate.optional(),
    /** Mezuniyet tarihi. Yoksa öğrenim sürüyordur. */
    endedAt: partialDate.optional(),
    expectedAt: partialDate.optional(),
  })
  .refine(({ endedAt, expectedAt }) => !(endedAt && expectedAt), {
    path: ['expectedAt'],
    message: 'Mezun olunan okulda beklenen mezuniyet yazılmaz',
  })
  .refine(({ startedAt, endedAt }) => !(startedAt && endedAt && isBefore(endedAt, startedAt)), {
    path: ['endedAt'],
    message: 'Bitiş tarihi başlangıçtan önce olamaz',
  });

/** İş, staj ve gönüllü çalışma. */
const experience = z
  .strictObject({
    company: text,
    role: text,
    logo,
    /** Çalışma biçimi: "Uzaktan", "Ofiste" */
    workplace: text.optional(),
    startedAt: partialDate,
    /** Yoksa iş sürüyordur. */
    endedAt: partialDate.optional(),
    highlights: z.array(text).min(1),
    skills: z.array(text).default([]),
    /** Görevin geçtiği sayfa. */
    url: httpsUrl.optional(),
  })
  .refine(({ startedAt, endedAt }) => !(endedAt && isBefore(endedAt, startedAt)), {
    path: ['endedAt'],
    message: 'Bitiş tarihi başlangıçtan önce olamaz',
  });

const certificate = z.strictObject({
  name: text,
  issuer: text.optional(),
  date: partialDate.optional(),
  /** Doğrulama adresi. */
  url: httpsUrl.optional(),
  /** Belgenin görseli: src/assets/sertifikalar altındaki dosyanın uzantısız adı. */
  image: text.optional(),
  /** Her zaman görünür; sabitlenmeyenler açılır bölümde durur. */
  pinned: z.boolean().default(false),
});

/**
 * Kişisel bilgiler. Bilinmeyen alan derlemeyi durdurur, böylece telefon veya açık adres
 * yanlışlıkla yayına girmez (NFR-04). Listeler yeniden eskiye yazılır.
 */
export const profileSchema = z.strictObject({
  name: text,
  headline: text,
  summary: text,
  github: httpsUrl,
  email: z.email().optional(),
  linkedin: httpsUrl.optional(),
  /** İçerik klasöründeki PDF. Dosya adı indirme adresi olur. */
  cv: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*\.pdf$/, 'Dosya adı "berat-agca-cv.pdf" biçiminde olmalı')
    .optional(),
  education: z.array(education).min(1),
  experience: z.array(experience).default([]),
  volunteering: z.array(experience).default([]),
  certificates: z.array(certificate).default([]),
  languages: z.array(z.strictObject({ name: text, level: text })).default([]),
});

export type Profile = z.infer<typeof profileSchema>;
export type Certificate = Profile['certificates'][number];
export type Education = Profile['education'][number];
export type Experience = Profile['experience'][number];

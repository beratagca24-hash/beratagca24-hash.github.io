import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { contentDir } from './content-dir';
import { formatOpenPeriod, formatDate } from './dates';
import { profileSchema, type Education, type Profile } from './profile-schema';

function readProfile(): Profile {
  const path = join(contentDir, 'profile.json');
  const result = profileSchema.safeParse(JSON.parse(readFileSync(path, 'utf8')));
  if (!result.success) {
    const issues = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`${path} geçersiz\n${issues.join('\n')}`);
  }
  const { cv } = result.data;
  if (cv && !existsSync(join(contentDir, cv))) throw new Error(`${contentDir}/${cv} bulunamadı`);
  return result.data;
}

/** Derleme sırasında bir kez okunur; değişince geliştirme sunucusu yeniden başlatılır. */
export const profile = readProfile();

/** CV PDF'inin sitedeki adresi; CV yoksa bağlantısı da üretilmez (BR-07). */
export const cvUrl = profile.cv && `/cv/${profile.cv}`;

/** "İstanbul Beykent Üniversitesi, Yazılım Mühendisliği öğrencisi" */
export function educationTitle({ school, program, endedAt }: Education): string {
  return `${school}, ${program} ${endedAt ? 'mezunu' : 'öğrencisi'}`;
}

/** Beklenen mezuniyet dönemin sonu olarak yazılır. Tarihi verilmeyen öğrenim için boş döner. */
export function educationPeriod({ startedAt, endedAt, expectedAt }: Education): string {
  const end = endedAt ?? expectedAt;
  if (startedAt) return formatOpenPeriod(startedAt, end);
  return end ? formatDate(end) : '';
}

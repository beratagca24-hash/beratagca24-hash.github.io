import type { competitionResults, projectStatuses, skillGroups } from './content-schema';

export const statusLabels: Record<(typeof projectStatuses)[number], string> = {
  basvuru: 'Başvuru aşamasında',
  gelistiriliyor: 'Geliştiriliyor',
  kullanimda: 'Kullanımda',
  tamamlandi: 'Tamamlandı',
  arsiv: 'Arşivde',
};

/** Araştırma projesi yazılım gibi "geliştirilmez" veya "kullanıma girmez". */
export const researchStatusLabels: typeof statusLabels = {
  ...statusLabels,
  gelistiriliyor: 'Yürütülüyor',
  kullanimda: 'Uygulamada',
};

export const resultLabels: Record<(typeof competitionResults)[number], string> = {
  birincilik: 'Birincilik',
  ikincilik: 'İkincilik',
  ucunculuk: 'Üçüncülük',
  'ozel-odul': 'Özel ödül',
  finalist: 'Finalist',
  katilim: 'Katılım',
};

export const skillGroupLabels: Record<(typeof skillGroups)[number], string> = {
  dil: 'Programlama dilleri',
  backend: 'Backend',
  'masaustu-mobil': 'Masaüstü ve mobil',
  frontend: 'Frontend',
  veritabani: 'Veritabanı',
  arac: 'Araçlar',
  yaklasim: 'Yazılım yaklaşımları',
  donanim: 'Donanım ve üretim',
};

export const teamLabel = (size: number) => (size === 1 ? 'Bireysel' : `${size} kişilik ekip`);

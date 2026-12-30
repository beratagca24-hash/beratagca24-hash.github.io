/** Yayın, sıralama ve ilişki kuralları. Astro'ya bağlı olmadığı için birim testle denetlenir. */

interface Entry {
  id: string;
  data: { draft: boolean };
}

export type Published<T extends Entry> = T & { data: Extract<T['data'], { draft: false }> };

export const MAX_FEATURED = 3;

export function isPublished<T extends Entry>(entry: T): entry is Published<T> {
  return !entry.data.draft;
}

/** Kimliği verilen kaydı bulur. Yazım hatası sessizce kaybolmasın diye bulunamazsa derlemeyi durdurur. */
export function requireEntry<T extends { id: string }>(
  entries: readonly T[],
  id: string,
  owner: string,
): T {
  const found = entries.find((entry) => entry.id === id);
  if (!found) throw new Error(`${owner}: "${id}" adlı kayıt bulunamadı`);
  return found;
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Önce `order` küçükten büyüğe, eşitlikte yeniden eskiye. */
export function sortProjects<T extends { id: string; data: { order: number; startedAt: string } }>(
  projects: readonly T[],
): T[] {
  return projects.toSorted(
    (a, b) =>
      a.data.order - b.data.order ||
      compare(b.data.startedAt, a.data.startedAt) ||
      compare(a.id, b.id),
  );
}

/** Yeniden eskiye. */
export function sortCompetitions<T extends { id: string; data: { date: string } }>(
  competitions: readonly T[],
): T[] {
  return competitions.toSorted((a, b) => compare(b.data.date, a.data.date) || compare(a.id, b.id));
}

/** Ana sayfada gösterilecekler. Hiçbiri işaretlenmemişse sıradaki ilk projeler. */
export function pickFeatured<T extends { data: { featured: boolean } }>(sorted: readonly T[]): T[] {
  const featured = sorted.filter(({ data }) => data.featured);
  if (featured.length > MAX_FEATURED) {
    throw new Error(`En fazla ${MAX_FEATURED} proje öne çıkarılabilir, ${featured.length} var`);
  }
  return featured.length > 0 ? featured : sorted.slice(0, MAX_FEATURED);
}

/** Her zaman görünen ve açılır bölümde duran sertifikalar. Hiçbiri sabitlenmemişse ilk üçü görünür. */
export function splitCertificates<T extends { pinned: boolean }>(
  certificates: readonly T[],
): { shown: T[]; rest: T[] } {
  const shown = certificates.filter(({ pinned }) => pinned);
  if (shown.length === 0) return { shown: certificates.slice(0, 3), rest: certificates.slice(3) };
  return { shown, rest: certificates.filter(({ pinned }) => !pinned) };
}

/** Listedeki sonraki kayıt; sondan başa döner. Tek kayıt varsa sonraki yoktur. */
export function nextEntry<T extends { id: string }>(
  entries: readonly T[],
  id: string,
): T | undefined {
  if (entries.length < 2) return undefined;
  const index = entries.findIndex((entry) => entry.id === id);
  return entries[(index + 1) % entries.length];
}

const dayMonthYear = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthYear = new Intl.DateTimeFormat('tr-TR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "2026-05-04" -> "4 Mayıs 2026", "2026-05" -> "Mayıs 2026", "2026" -> "2026" */
export function formatDate(value: string): string {
  if (!value.includes('-')) return value;
  const format = value.length > 'YYYY-AA'.length ? dayMonthYear : monthYear;
  return format.format(new Date(value));
}

/** Tarihleri ikisinin de bildirdiği kısma kadar karşılaştırır: "2026-07", "2026-07-06"dan önce değildir. */
export function isBefore(date: string, other: string): boolean {
  const known = Math.min(date.length, other.length);
  return date.slice(0, known) < other.slice(0, known);
}

/** Aynı ay içinde başlayıp biten iş tek tarihle yazılır. */
export function formatPeriod(start: string, end: string): string {
  return start === end ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`;
}

/** Bitişi olmayan dönem sürüyordur: "Eylül 2023 – sürüyor" */
export function formatOpenPeriod(start: string, end: string | undefined): string {
  return end ? formatPeriod(start, end) : `${formatDate(start)} – sürüyor`;
}

import { describe, expect, it } from 'vitest';
import { formatPeriod, formatDate } from '../../src/lib/dates';

describe('tarih biçimi', () => {
  it('ayı Türkçe yazar ve saat diliminden etkilenmez', () => {
    expect(formatDate('2026-01')).toBe('Ocak 2026');
    expect(formatDate('2025-08')).toBe('Ağustos 2025');
  });

  it('günü biliniyorsa yazar', () => {
    expect(formatDate('2026-07-06')).toBe('6 Temmuz 2026');
    expect(formatPeriod('2023-10-02', '2027-05-30')).toBe('2 Ekim 2023 – 30 Mayıs 2027');
  });

  it('ayı bilinmeyen yılı olduğu gibi yazar', () => {
    expect(formatDate('2027')).toBe('2027');
  });

  it('aralığı yazar, aynı ayı tekrarlamaz', () => {
    expect(formatPeriod('2025-02', '2025-06')).toBe('Şubat 2025 – Haziran 2025');
    expect(formatPeriod('2025-02', '2025-02')).toBe('Şubat 2025');
  });
});

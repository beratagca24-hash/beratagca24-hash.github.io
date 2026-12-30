import { z } from 'astro/zod';

export const text = z.string().trim().min(1);
export const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Tarih "YYYY-AA" biçiminde olmalı');
/** Bilindiği kadar yazılan tarih: "YYYY", "YYYY-AA" veya "YYYY-AA-GG". */
export const partialDate = z.union([z.string().regex(/^\d{4}$/), yearMonth, z.iso.date()], {
  error: 'Tarih "YYYY", "YYYY-AA" veya "YYYY-AA-GG" biçiminde olmalı',
});
export const httpsUrl = z.url({
  protocol: /^https$/,
  error: 'https ile başlayan bir adres olmalı',
});

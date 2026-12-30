import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { contentDir } from '../../lib/content-dir';
import { profile } from '../../lib/profile';

/** CV yoksa sayfa da üretilmez (BR-07). */
export function getStaticPaths() {
  return profile.cv ? [{ params: { name: profile.cv.replace(/\.pdf$/, '') } }] : [];
}

export const GET: APIRoute = async () => {
  if (!profile.cv) return new Response(null, { status: 404 });
  const pdf = await readFile(join(contentDir, profile.cv));
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf' } });
};

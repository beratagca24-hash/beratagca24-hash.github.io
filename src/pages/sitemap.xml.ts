import type { APIRoute } from 'astro';
import { getCompetitions, getProjects } from '../lib/content';
import { canonicalUrl } from '../lib/seo';

/** Arama motoruna açık bütün sayfalar; taslaklar ve 404 girmez. */
export const GET: APIRoute = async ({ site }) => {
  const [projects, competitions] = await Promise.all([getProjects(), getCompetitions()]);
  const list = (root: string, entries: readonly { id: string }[]) =>
    entries.length > 0 ? [root, ...entries.map(({ id }) => `${root}${id}/`)] : [];
  const paths = [
    '/',
    '/hakkimda/',
    ...list('/projeler/', projects),
    ...list('/yarismalar/', competitions),
  ];
  const urls = paths.map((path) => `  <url><loc>${canonicalUrl(path, site)}</loc></url>`);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};

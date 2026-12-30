import { profile } from './profile';

/** Ana sayfada yalnızca ad, diğer sayfalarda "Sayfa | Ad". */
export function pageTitle(title?: string): string {
  const trimmed = title?.trim();
  return trimmed ? `${trimmed} | ${profile.name}` : profile.name;
}

/** Sorgu ve parça bilgisini atarak mutlak kanonik adresi üretir. */
export function canonicalUrl(pathname: string, site: URL | undefined): string {
  if (!site) throw new Error('astro.config.mjs içinde site tanımlı olmalı');
  const url = new URL(pathname, site);
  url.search = '';
  url.hash = '';
  return url.href;
}

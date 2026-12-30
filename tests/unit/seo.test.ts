import { describe, expect, it } from 'vitest';
import { canonicalUrl, pageTitle } from '../../src/lib/seo';

const site = new URL('https://example.com');

describe('pageTitle', () => {
  it('sayfa adını site adından önce yazar', () => {
    expect(pageTitle('Projeler')).toBe('Projeler | Berat Ağca');
  });

  it.each([undefined, '', '   '])('boş başlıkta (%j) yalnızca adı döndürür', (title) => {
    expect(pageTitle(title)).toBe('Berat Ağca');
  });
});

describe('canonicalUrl', () => {
  it('mutlak adres üretir', () => {
    expect(canonicalUrl('/projeler/', site)).toBe('https://example.com/projeler/');
  });

  it('site tanımlı değilse durur', () => {
    expect(() => canonicalUrl('/', undefined)).toThrow('site tanımlı olmalı');
  });

  it('sorgu ve parça bilgisini atar', () => {
    expect(canonicalUrl('/projeler/?ref=cv#ilk', site)).toBe('https://example.com/projeler/');
  });
});

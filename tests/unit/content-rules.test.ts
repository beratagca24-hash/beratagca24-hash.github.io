import { describe, expect, it } from 'vitest';
import {
  isPublished,
  nextEntry,
  pickFeatured,
  requireEntry,
  sortCompetitions,
  sortProjects,
  splitCertificates,
} from '../../src/lib/content-rules';

const ids = (entries: readonly { id: string }[]) => entries.map(({ id }) => id);
const project = (id: string, order: number, startedAt: string, featured = false) => ({
  id,
  data: { order, startedAt, featured },
});

describe('isPublished', () => {
  it('taslakları eler', () => {
    const entries = [
      { id: 'yayinda', data: { draft: false } },
      { id: 'taslak', data: { draft: true } },
    ];
    expect(ids(entries.filter((entry) => isPublished(entry)))).toEqual(['yayinda']);
  });
});

describe('requireEntry', () => {
  it('kaydı döndürür, yoksa sahibini ve kimliği söyleyerek durur', () => {
    const entries = [{ id: 'java' }];
    expect(requireEntry(entries, 'java', 'proje')).toBe(entries[0]);
    expect(() => requireEntry(entries, 'jva', 'proje')).toThrow('proje: "jva"');
  });
});

describe('sıralama', () => {
  it('projeleri order, tarih ve kimliğe göre sıralar, girdiyi değiştirmez', () => {
    const input = [
      project('eski', 0, '2024-01'),
      project('sonda', 1, '2026-01'),
      project('b-yeni', 0, '2025-01'),
      project('a-yeni', 0, '2025-01'),
    ];
    expect(ids(sortProjects(input))).toEqual(['a-yeni', 'b-yeni', 'eski', 'sonda']);
    expect(ids(input)).toEqual(['eski', 'sonda', 'b-yeni', 'a-yeni']);
  });

  it('yarışmaları yeniden eskiye sıralar', () => {
    const input = [
      { id: 'eski', data: { date: '2024-11' } },
      { id: 'yeni', data: { date: '2025-05' } },
    ];
    expect(ids(sortCompetitions(input))).toEqual(['yeni', 'eski']);
  });
});

describe('pickFeatured', () => {
  const plain = ['a', 'b', 'c', 'd'].map((id) => project(id, 0, '2025-01'));
  const featured = ['e', 'f', 'g', 'h'].map((id) => project(id, 0, '2025-01', true));

  it('işaretlenenleri, yoksa ilk üç projeyi seçer', () => {
    expect(ids(pickFeatured([...plain, ...featured.slice(0, 2)]))).toEqual(['e', 'f']);
    expect(ids(pickFeatured(plain))).toEqual(['a', 'b', 'c']);
    expect(pickFeatured([])).toEqual([]);
  });

  it('üçten fazla öne çıkan projede durur', () => {
    expect(() => pickFeatured(featured)).toThrow('En fazla 3');
  });
});

describe('splitCertificates', () => {
  const list = (pinned: string) =>
    ['a', 'b', 'c', 'd'].map((id) => ({ id, pinned: pinned.includes(id) }));

  it('sabitlenenleri her zaman gösterir, kalanları ayırır', () => {
    const { shown, rest } = splitCertificates(list('bd'));
    expect(ids(shown)).toEqual(['b', 'd']);
    expect(ids(rest)).toEqual(['a', 'c']);
  });

  it('sabitlenen yoksa ilk üçünü gösterir', () => {
    const { shown, rest } = splitCertificates(list(''));
    expect(ids(shown)).toEqual(['a', 'b', 'c']);
    expect(ids(rest)).toEqual(['d']);
  });
});

describe('nextEntry', () => {
  const entries = [{ id: 'a' }, { id: 'b' }];

  it('sonraki kaydı verir ve sondan başa döner', () => {
    expect(nextEntry(entries, 'a')?.id).toBe('b');
    expect(nextEntry(entries, 'b')?.id).toBe('a');
  });

  it('tek kayıtta sonraki yoktur', () => {
    expect(nextEntry([{ id: 'a' }], 'a')).toBeUndefined();
  });
});

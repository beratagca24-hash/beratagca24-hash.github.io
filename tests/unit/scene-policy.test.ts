import { describe, expect, it } from 'vitest';
import { shouldLoad, type Visit } from '../../src/scripts/scene-policy';

const visit = (changes: Partial<Visit> = {}): Visit => ({
  reducedMotion: false,
  saveData: false,
  failed: false,
  ...changes,
});

describe('shouldLoad', () => {
  it('engel yoksa her ziyarette yükler', () => {
    expect(shouldLoad(visit())).toBe(true);
  });

  it.each([{ reducedMotion: true }, { saveData: true }, { failed: true }])(
    '%o iken yüklemez',
    (changes) => {
      expect(shouldLoad(visit(changes))).toBe(false);
    },
  );
});

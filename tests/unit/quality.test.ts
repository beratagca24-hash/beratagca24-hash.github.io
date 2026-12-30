import { describe, expect, it } from 'vitest';
import { createTierMonitor, median } from '../../src/scene/quality';

function pushMany(monitor: ReturnType<typeof createTierMonitor>, count: number, time: number) {
  return Array.from({ length: count }, () => monitor.push(time)).filter(
    (verdict) => verdict !== undefined,
  );
}

describe('median', () => {
  it('tek, çift ve boş dizide doğru sonucu verir', () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(median([])).toBeUndefined();
  });
});

describe('createTierMonitor', () => {
  it('akıcı çizimde ve sınırın tam üstünde kademeyi korur', () => {
    expect(pushMany(createTierMonitor('high'), 300, 16)).toEqual([]);
    expect(pushMany(createTierMonitor('high'), 300, 25)).toEqual([]);
  });

  it('birkaç yavaş karede kademe düşürmez', () => {
    const monitor = createTierMonitor('high');
    pushMany(monitor, 60, 16);
    expect(pushMany(monitor, 5, 500)).toEqual([]);
    expect(pushMany(monitor, 120, 16)).toEqual([]);
  });

  it('sürekli yavaşlıkta basamak basamak iner, sonra vazgeçer', () => {
    const monitor = createTierMonitor('high');
    expect(pushMany(monitor, 200, 60).slice(0, 3)).toEqual(['medium', 'low', 'too-slow']);
  });

  it('en düşük kademede 40 ms altını kabul eder', () => {
    expect(pushMany(createTierMonitor('low'), 300, 35)).toEqual([]);
  });

  it('hızlansa da kademeyi geri yükseltmez', () => {
    const monitor = createTierMonitor('high');
    expect(pushMany(monitor, 63, 30)).toEqual(['medium']);
    expect(pushMany(monitor, 300, 5)).toEqual([]);
  });

  it('duraklamadan sonraki ilk kareleri saymaz', () => {
    const monitor = createTierMonitor('medium');
    for (let pause = 0; pause < 100; pause += 1) {
      monitor.resume();
      expect(pushMany(monitor, 3, 900)).toEqual([]);
    }
    expect(monitor.frameTime()).toBeUndefined();
  });
});

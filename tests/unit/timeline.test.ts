import { describe, expect, it } from 'vitest';
import { cues, pageCues, resolveStops } from '../../src/scene/cues';
import {
  damp,
  fitDistance,
  liftAmount,
  samplePose,
  stopScroll,
  type Pose,
  type Stop,
} from '../../src/scene/timeline';

const pose = (frame: number): Pose => ({
  frame,
  polar: 0,
  azimuth: 0,
  explode: 0,
  shiftX: 0,
  shiftY: 0,
});

function frameAt(stops: readonly Stop[], scroll: number): number {
  const out = pose(NaN);
  samplePose(stops, scroll, out);
  return out.frame;
}

describe('samplePose', () => {
  const stops = [
    { scroll: 100, pose: pose(10) },
    { scroll: 200, pose: pose(20) },
    { scroll: 400, pose: pose(40) },
  ];

  it('ilk duraktan önce ve son duraktan sonra uçlarda kalır', () => {
    expect(frameAt(stops, -50)).toBe(10);
    expect(frameAt(stops, 9999)).toBe(40);
  });

  it('durağın tam üstünde durağın değerini verir', () => {
    expect([100, 200, 400].map((scroll) => frameAt(stops, scroll))).toEqual([10, 20, 40]);
  });

  it('arada kesintisiz ve tek yönlü ilerler', () => {
    expect(frameAt(stops, 150)).toBeCloseTo(15);
    expect(frameAt(stops, 300)).toBeCloseTo(30);
    const samples = Array.from({ length: 61 }, (_, index) => frameAt(stops, 100 + index * 5));
    expect(samples).toEqual(samples.toSorted((a, b) => a - b));
  });

  it('tek durakta ve aynı konumdaki duraklarda geçerli değer üretir', () => {
    expect(frameAt([{ scroll: 0, pose: pose(7) }], 500)).toBe(7);
    const same = [
      { scroll: 100, pose: pose(1) },
      { scroll: 100, pose: pose(2) },
    ];
    expect([0, 100, 200].map((scroll) => frameAt(same, scroll))).toEqual([1, 2, 2]);
  });

  it('durak yoksa hata verir', () => {
    expect(() => frameAt([], 0)).toThrow('kamera durağı');
  });
});

describe('stopScroll', () => {
  it('uzun bölümde ilerlemeyi, kısa ve boş bölümde başlangıcı verir', () => {
    expect(stopScroll(1000, 2200, 1000, 0.5)).toBe(1600);
    expect(stopScroll(1000, 400, 1000, 0.5)).toBe(1000);
    expect(stopScroll(1000, 0, 1000, 1)).toBe(1000);
  });
});

describe('resolveStops', () => {
  const viewport = 800;
  const boxes = new Map([
    ['hero', { top: 0, height: 800 }],
    ['tanitim', { top: 800, height: 800 }],
    ['bolumler', { top: 1600, height: 1760 }],
    ['projeler', { top: 3360, height: 900 }],
    ['iletisim', { top: 5000, height: 800 }],
  ]);

  it('bütün durakları sayfa sırasında üretir', () => {
    const scrolls = resolveStops(boxes, viewport, 1.6).map(({ scroll }) => scroll);
    expect(scrolls).toHaveLength(cues.length);
    expect(scrolls).toEqual(scrolls.toSorted((a, b) => a - b));
    expect(new Set(scrolls).size).toBe(cues.length);
  });

  it('sayfada olmayan bölümü atlar', () => {
    const only = new Map([['hero', { top: 0, height: 800 }]]);
    expect(resolveStops(only, viewport, 1.6)).toHaveLength(1);
  });

  it('ana sayfa dışında bölüm boyunca ilerler, listede başlık çıkarken ayrılır', () => {
    const page = resolveStops(new Map([['sayfa', { top: 60, height: 2860 }]]), viewport, 1);
    expect(page.map(({ scroll }) => Math.round(scroll))).toEqual([60, 781, 1399, 2120]);
    expect(page.map(({ pose: { explode } }) => explode)).toEqual([0, 1, 1, 0]);
    const list = resolveStops(new Map([['liste', { top: 60, height: 2860 }]]), viewport, 1);
    expect(list.map(({ scroll }) => scroll)).toEqual([60, 460]);
  });

  it('kendi kutusundaki nesneyi hiçbir en boy oranında kaydırmaz', () => {
    const every = new Map(pageCues.map(({ section }) => [section, { top: 0, height: 900 }]));
    for (const aspect of [0.6, 1.7]) {
      const stops = resolveStops(every, viewport, aspect);
      expect(stops).toHaveLength(pageCues.length);
      for (const { pose } of stops) expect(pose).toMatchObject({ shiftX: 0, shiftY: 0 });
    }
  });

  it('dikey ekranda nesneyi yana değil yukarı kaydırır', () => {
    const [wide] = resolveStops(boxes, viewport, 1.6);
    const [tall] = resolveStops(boxes, viewport, 0.5);
    expect(wide?.pose).toMatchObject({ shiftX: 0.2, shiftY: 0 });
    expect(tall?.pose).toMatchObject({ shiftX: 0, shiftY: 0.2 });
  });
});

describe('fitDistance', () => {
  it.each([0.46, 1, 1.78])('en boy oranı %s iken dar kenara istenen boyutu sığdırır', (aspect) => {
    const fov = 0.5;
    const visibleHeight = 2 * fitDistance(120, fov, aspect) * Math.tan(fov / 2);
    expect(Math.min(visibleHeight, visibleHeight * aspect)).toBeCloseTo(120);
  });
});

describe('liftAmount', () => {
  it('uçlarda her parça tam kapalı ve tam ayrıktır', () => {
    for (const order of [0, 0.3, 0.5, 0.65, 0.85, 1]) {
      expect(liftAmount(0, order)).toBe(0);
      expect(liftAmount(1, order)).toBeCloseTo(1);
    }
  });

  it('sırası önde olan parça daha önde gider', () => {
    expect(liftAmount(0.4, 1)).toBeGreaterThan(liftAmount(0.4, 0.5));
    expect(liftAmount(0.4, 0.5)).toBeGreaterThan(liftAmount(0.4, 0));
  });
});

describe('damp', () => {
  it('hedefe yaklaşır ve kare hızından etkilenmez', () => {
    const once = damp(0, 1, 8, 0.1);
    const twice = damp(damp(0, 1, 8, 0.05), 1, 8, 0.05);
    expect(once).toBeGreaterThan(0.5);
    expect(once).toBeLessThan(1);
    expect(twice).toBeCloseTo(once);
  });
});

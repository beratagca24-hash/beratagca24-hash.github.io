import type { QualityTier } from './types';

export const pixelRatioLimit: Record<QualityTier, number> = { low: 1, medium: 1.5, high: 2 };

const WINDOW = 60;
/** Duraklamadan ve kademe değişiminden sonraki ilk kareler ölçüme girmez. */
const WARMUP = 3;
const SLOW_MS = 25;
const TOO_SLOW_MS = 40;

const lowerTier: Record<QualityTier, QualityTier | undefined> = {
  high: 'medium',
  medium: 'low',
  low: undefined,
};

export function median(values: readonly number[]): number | undefined {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = sorted.length / 2;
  const upper = sorted[Math.floor(middle)];
  const lower = sorted[Math.ceil(middle) - 1];
  return upper === undefined || lower === undefined ? undefined : (lower + upper) / 2;
}

export interface TierMonitor {
  /** Ölçülen kare süresini ekler. Kademe değişmeliyse yenisini, yetmiyorsa `too-slow` döndürür. */
  push(milliseconds: number): QualityTier | 'too-slow' | undefined;
  /** Çizim yeniden başladığında çağrılır. */
  resume(): void;
  frameTime(): number | undefined;
}

/** Kademeyi yalnızca düşürür, böylece görüntü salınmaz (ADR-0003). */
export function createTierMonitor(initial: QualityTier): TierMonitor {
  let tier = initial;
  let samples: number[] = [];
  let skip = WARMUP;

  return {
    push(milliseconds) {
      if (skip > 0) {
        skip -= 1;
        return undefined;
      }
      samples.push(milliseconds);
      if (samples.length > WINDOW) samples.shift();
      if (samples.length < WINDOW) return undefined;

      const time = median(samples) ?? 0;
      const next = lowerTier[tier];
      if (next && time > SLOW_MS) {
        tier = next;
        samples = [];
        skip = WARMUP;
        return next;
      }
      return !next && time > TOO_SLOW_MS ? 'too-slow' : undefined;
    },
    resume() {
      skip = WARMUP;
    },
    frameTime: () => median(samples),
  };
}

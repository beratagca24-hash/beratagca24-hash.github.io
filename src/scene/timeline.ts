/** Kaydırma konumundan sahne durumunu hesaplayan saf fonksiyonlar. DOM'a ve three nesnelerine dokunmaz. */

export const poseKeys = ['frame', 'polar', 'azimuth', 'explode', 'shiftX', 'shiftY'] as const;

/** Kamera ve nesnenin bir andaki durumu. Açılar radyan, uzunluklar milimetredir. */
export type Pose = Record<(typeof poseKeys)[number], number>;

export interface Stop {
  scroll: number;
  pose: Readonly<Pose>;
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function smoothstep(value: number): number {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Bölümün `position` noktasının (0 baş, 1 son) ekranda aynı orana geldiği kaydırma değeri.
 * Ekrandan kısa bölümde bütün noktalar bölümün başıdır.
 */
export function stopScroll(
  top: number,
  height: number,
  viewport: number,
  position: number,
): number {
  return top + position * Math.max(0, height - viewport);
}

/** Kaydırma değerindeki durumu `out` içine yazar. Duraklar kaydırmaya göre sıralı olmalıdır. */
export function samplePose(stops: readonly Stop[], scroll: number, out: Pose): void {
  const first = stops[0];
  if (!first) throw new Error('En az bir kamera durağı gerekli');

  let from = first;
  let to = first;
  for (const stop of stops) {
    to = stop;
    if (stop.scroll > scroll) break;
    from = stop;
  }

  const span = to.scroll - from.scroll;
  const t = span > 0 ? smoothstep((scroll - from.scroll) / span) : 0;
  for (const key of poseKeys) out[key] = from.pose[key] + (to.pose[key] - from.pose[key]) * t;
}

/** Bir parçanın kalkış oranı. `explode`: 0 kapalı, 1 ayrık. `order`: 1 önce ayrılır, son döner. */
export function liftAmount(explode: number, order: number): number {
  const delay = (1 - order) * 0.42;
  return smoothstep((explode - delay) / 0.58);
}

/** `size` milimetreyi ekranın dar kenarına sığdıran kamera uzaklığı. `fov` dikey, radyan. */
export function fitDistance(size: number, fov: number, aspect: number): number {
  return size / 2 / Math.tan(fov / 2) / Math.min(1, aspect);
}

/** Kare süresinden bağımsız yumuşatma. */
export function damp(current: number, target: number, rate: number, seconds: number): number {
  return target + (current - target) * Math.exp(-rate * seconds);
}

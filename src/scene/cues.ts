import type { Pose, Stop } from './timeline';
import { stopScroll } from './timeline';

const radians = (degrees: number) => (degrees * Math.PI) / 180;

interface Cue {
  section: string;
  /** Bölüm içindeki yer: 0 baş, 1 son. */
  position: number;
  /** Ekranın dar kenarına sığacak uzunluk (mm). */
  frame: number;
  /** Dikeyden eğim ve yatay dönüş (derece). */
  polar: number;
  azimuth: number;
  explode: number;
  /** Nesnenin ekran oranı olarak kayması: sağa ve yukarı pozitif. */
  wide: readonly [x: number, y: number];
  tall: readonly [x: number, y: number];
  /** Durak bölüm boyunca değil, bölümün başı ekrandan çıkarken ilerler; `position` ekran boyudur. */
  leaving?: true;
}

// Kaynak: docs/ui-guidelines.md Bölüm 5
export const cues: readonly Cue[] = [
  {
    section: 'hero',
    position: 0,
    frame: 120,
    polar: 55,
    azimuth: 35,
    explode: 0,
    wide: [0.2, 0],
    tall: [0, 0.2],
  },
  {
    section: 'tanitim',
    position: 0.5,
    frame: 40,
    polar: 30,
    azimuth: 15,
    explode: 0,
    wide: [-0.2, 0],
    tall: [0, 0.2],
  },
  {
    section: 'bolumler',
    position: 0.1,
    frame: 110,
    polar: 65,
    azimuth: 40,
    explode: 0,
    wide: [0, 0],
    tall: [0, 0.1],
  },
  {
    section: 'bolumler',
    position: 0.6,
    frame: 125,
    polar: 72,
    azimuth: 60,
    explode: 1,
    wide: [0, 0],
    tall: [0, 0.1],
  },
  {
    section: 'bolumler',
    position: 1,
    frame: 125,
    polar: 72,
    azimuth: 75,
    explode: 1,
    wide: [0, 0],
    tall: [0, 0.1],
  },
  {
    section: 'projeler',
    position: 0,
    frame: 75,
    polar: 48,
    azimuth: 110,
    explode: 0,
    wide: [0.3, 0.25],
    // Dar ekranda bölümle birlikte yukarı çıkar, yazılar üstünden geçmez.
    tall: [0, 1.1],
  },
  {
    section: 'iletisim',
    position: 0.5,
    frame: 130,
    polar: 55,
    azimuth: 35,
    explode: 0,
    wide: [0.2, 0],
    tall: [0, 0.2],
  },
];

const still = [0, 0] as const;
const closed = { frame: 96, polar: 55, explode: 0, wide: still, tall: still };
const open = { frame: 128, polar: 70, explode: 1, wide: still, tall: still };

/** Ana sayfa dışındaki sayfalar: nesne kendi kutusundadır, kaydırdıkça döner ve ayrılır. */
export const pageCues: readonly Cue[] = [
  { section: 'sayfa', position: 0, azimuth: 35, ...closed },
  { section: 'sayfa', position: 0.35, azimuth: 80, ...open },
  { section: 'sayfa', position: 0.65, azimuth: 145, ...open },
  { section: 'sayfa', position: 1, azimuth: 215, ...closed },
  { section: 'liste', position: 0, azimuth: 35, leaving: true, ...closed },
  { section: 'liste', position: 0.5, azimuth: 100, leaving: true, ...open },
  { section: 'hata', position: 0, azimuth: 60, ...open },
];

export interface SectionBox {
  top: number;
  height: number;
}

/** Sayfada bulunan bölümlerin duraklarını kaydırma sırasıyla üretir. */
export function resolveStops(
  boxes: ReadonlyMap<string, SectionBox>,
  viewport: number,
  aspect: number,
): Stop[] {
  return [...cues, ...pageCues]
    .flatMap((cue) => {
      const box = boxes.get(cue.section);
      if (!box) return [];
      const [shiftX, shiftY] = aspect < 1 ? cue.tall : cue.wide;
      const pose: Pose = {
        frame: cue.frame,
        polar: radians(cue.polar),
        azimuth: radians(cue.azimuth),
        explode: cue.explode,
        shiftX,
        shiftY,
      };
      const scroll = cue.leaving
        ? box.top + cue.position * viewport
        : stopScroll(box.top, box.height, viewport, cue.position);
      return [{ scroll, pose }];
    })
    .sort((a, b) => a.scroll - b.scroll);
}

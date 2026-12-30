import type { PartId } from '../types';

export interface PartSpec {
  /** Kare tabanın kenarı (mm). */
  size: number;
  /** Kapalıyken alt ve üst yüzey (mm). */
  bottom: number;
  top: number;
  /** Tam ayrıldığında yükselme (mm). */
  lift: number;
  /** 1 önce ayrılır, son döner. */
  order: number;
  /** Ortası boşsa açıklığın kenarı (mm). */
  opening?: number;
}

// Kaynak: docs/ui-guidelines.md Bölüm 5
export const partSpecs: Readonly<Record<PartId, PartSpec>> = {
  glass: { size: 57.6, bottom: 13, top: 15, lift: 62, order: 1 },
  frame: { size: 64, bottom: 3, top: 15, lift: 50, order: 0.85, opening: 58 },
  chip: { size: 24, bottom: 10.6, top: 12.6, lift: 24, order: 0.65 },
  board: { size: 56, bottom: 9, top: 10.6, lift: 14, order: 0.5 },
  heatsink: { size: 48, bottom: 3, top: 9, lift: 6, order: 0.3 },
  base: { size: 64, bottom: 0, top: 3, lift: 0, order: 0 },
};

export const partIds = Object.keys(partSpecs) as PartId[];

/** Etiketin bağlandığı köşe, yuvarlatmanın içinde kalacak kadar içeridedir (mm). */
const LABEL_INSET = 1.5;

/** Parçanın, kamera dururken ekranda en sağda kalan köşesi; y parçanın tabanına göredir. */
export function labelAnchor(id: PartId): readonly [x: number, y: number, z: number] {
  const { size, bottom, top } = partSpecs[id];
  const corner = size / 2 - LABEL_INSET;
  return [corner, (top - bottom) / 2, -corner];
}

/** Nesnenin kapalı ve ayrık halinin dikey ortası; kamera buraya bakar. */
export const CLOSED_CENTER = 7.5;
export const OPEN_CENTER = 38.5;

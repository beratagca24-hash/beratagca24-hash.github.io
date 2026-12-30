import type { BufferGeometry, Path } from 'three';
import { BufferAttribute, ExtrudeGeometry, Shape, ShapeGeometry } from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const CURVE_SEGMENTS = 12;
/** Köşe yayının dilimlerini (7,5°) yumuşatır, düz yüzü pahtan (30°) ayrı tutar. */
const CREASE_ANGLE = 0.2;

interface SlabOptions {
  size: number;
  height: number;
  radius: number;
  bevel: number;
  opening?: { size: number; radius: number } | undefined;
}

function traceRoundedSquare(path: Path, size: number, radius: number): void {
  const inner = size / 2 - radius;
  path.absarc(inner, -inner, radius, -Math.PI / 2, 0);
  path.absarc(inner, inner, radius, 0, Math.PI / 2);
  path.absarc(-inner, inner, radius, Math.PI / 2, Math.PI);
  path.absarc(-inner, -inner, radius, Math.PI, Math.PI * 1.5);
}

/** Üçgenleri eğimine göre sıralar; three pahı yan duvarla aynı gruba koyduğu için gerekir. */
function separateBevel(geometry: BufferGeometry): void {
  const normal = geometry.getAttribute('normal');
  const flat: number[] = [];
  const bevel: number[] = [];
  for (let vertex = 0; vertex < normal.count; vertex += 3) {
    const tilt = Math.abs(normal.getY(vertex));
    (tilt > 0.01 && tilt < 0.99 ? bevel : flat).push(vertex, vertex + 1, vertex + 2);
  }

  const order = [...flat, ...bevel];
  for (const name of ['position', 'normal', 'uv']) {
    const source = geometry.getAttribute(name);
    const sorted = new BufferAttribute(
      new Float32Array(source.count * source.itemSize),
      source.itemSize,
    );
    order.forEach((from, to) => {
      for (let component = 0; component < source.itemSize; component += 1) {
        sorted.setComponent(to, component, source.getComponent(from, component));
      }
    });
    geometry.setAttribute(name, sorted);
  }
  geometry.clearGroups();
  geometry.addGroup(0, flat.length, 0);
  geometry.addGroup(flat.length, bevel.length, 1);
}

/**
 * Köşeleri yuvarlak, kenarları pahlı levha. Tabanı y=0, tavanı y=`height`.
 * Malzeme grupları: 0 yüzler ve yan duvar, 1 pah.
 */
export function createSlab({ size, height, radius, bevel, opening }: SlabOptions): BufferGeometry {
  const shape = new Shape();
  traceRoundedSquare(shape, size, radius);
  if (opening) {
    const hole = new Shape();
    traceRoundedSquare(hole, opening.size, opening.radius);
    shape.holes.push(hole);
  }

  const extruded = new ExtrudeGeometry(shape, {
    depth: height - 2 * bevel,
    curveSegments: CURVE_SEGMENTS,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    // Pah profili dışa büyütür; bu kaydırma verilen ölçüyü dış ölçü yapar.
    bevelOffset: -bevel,
  });
  extruded.rotateX(-Math.PI / 2);
  extruded.translate(0, bevel, 0);
  separateBevel(extruded);

  const slab = toCreasedNormals(extruded, CREASE_ANGLE);
  if (slab !== extruded) extruded.dispose();
  return slab;
}

/** Çipin üstündeki "BA" harfleri: y=0 düzleminde, ortalanmış, 8 mm yüksek. */
export function createMonogram(): BufferGeometry {
  const quarter = Math.PI / 2;

  const b = new Shape();
  b.moveTo(0, 0);
  b.lineTo(2.9, 0);
  b.absarc(2.9, 2.15, 2.15, -quarter, quarter);
  b.absarc(2.6, 6.15, 1.85, -quarter, quarter);
  b.lineTo(0, 8);
  const lower = new Shape();
  lower.moveTo(1.3, 1.2);
  lower.lineTo(2.8, 1.2);
  lower.absarc(2.8, 2.3, 1.1, -quarter, quarter);
  lower.lineTo(1.3, 3.4);
  const upper = new Shape();
  upper.moveTo(1.3, 4.6);
  upper.lineTo(2.3, 4.6);
  upper.absarc(2.3, 5.7, 1.1, -quarter, quarter);
  upper.lineTo(1.3, 6.8);
  b.holes.push(lower, upper);

  const left = 6;
  const a = new Shape();
  a.moveTo(left, 0);
  a.lineTo(left + 1.45, 0);
  a.lineTo(left + 2.05, 1.7);
  a.lineTo(left + 4.35, 1.7);
  a.lineTo(left + 4.95, 0);
  a.lineTo(left + 6.4, 0);
  a.lineTo(left + 3.95, 8);
  a.lineTo(left + 2.45, 8);
  const eye = new Shape();
  eye.moveTo(left + 2.45, 2.9);
  eye.lineTo(left + 3.95, 2.9);
  eye.lineTo(left + 3.2, 5.6);
  a.holes.push(eye);

  const letters = new ShapeGeometry([b, a], CURVE_SEGMENTS);
  letters.translate(-(left + 6.4) / 2, -4, 0);
  letters.rotateX(-Math.PI / 2);
  return letters;
}

import type { Object3D, PerspectiveCamera } from 'three';
import { Vector3 } from 'three';
import { labelAnchor } from './object/parts';
import { smoothstep } from './timeline';
import type { PartId } from './types';

/** Etiketler parçalar bu kadar ayrılınca belirmeye başlar; öncesinde üst üste binerlerdi. */
const REVEAL_FROM = 0.75;
/** Bu saydamlığın altındaki etiket tıklanamaz. */
const CLICKABLE_OPACITY = 0.5;

/** HTML etiketlerini parçaların ekrandaki yerine taşır. Düzen okumaz. */
export function createLabels(labels: ReadonlyMap<PartId, HTMLElement>) {
  const entries = [...labels].map(([id, element]) => ({
    id,
    element,
    anchor: new Vector3(...labelAnchor(id)),
    x: 0,
    y: 0,
  }));
  const point = new Vector3();
  let opacity = -1;

  return {
    /** Kamera konumu ve parça yükseklikleri o kare için ayarlandıktan sonra çağrılır. */
    update(
      camera: PerspectiveCamera,
      parts: Readonly<Record<PartId, Object3D>>,
      explode: number,
      width: number,
      height: number,
    ): void {
      const next = smoothstep((explode - REVEAL_FROM) / (1 - REVEAL_FROM));
      if (next !== opacity) {
        opacity = next;
        for (const { element } of entries) {
          element.style.opacity = String(opacity);
          element.style.pointerEvents = opacity < CLICKABLE_OPACITY ? 'none' : 'auto';
        }
      }
      if (opacity === 0) return;

      camera.updateMatrixWorld();
      let column = 0;
      for (const entry of entries) {
        point.copy(entry.anchor).add(parts[entry.id].position).project(camera);
        entry.x = ((point.x + 1) / 2) * width;
        entry.y = ((1 - point.y) / 2) * height;
        column = Math.max(column, entry.x);
      }
      for (const { element, x, y } of entries) {
        element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        element.style.setProperty('--leader', `${(column - x).toFixed(1)}px`);
      }
    },
    dispose(): void {
      for (const { element } of entries) {
        for (const property of ['opacity', 'pointer-events', 'transform', '--leader']) {
          element.style.removeProperty(property);
        }
      }
    },
  };
}

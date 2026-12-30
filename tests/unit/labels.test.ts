import { describe, expect, it } from 'vitest';
import { cues } from '../../src/scene/cues';
import { labelAnchor, partIds, partSpecs } from '../../src/scene/object/parts';

describe('labelAnchor', () => {
  it('ayrık duraklarda parçanın ekranda en sağdaki köşesidir', () => {
    for (const { azimuth } of cues.filter(({ explode }) => explode === 1)) {
      const turn = (azimuth * Math.PI) / 180;
      const toRight = (x: number, z: number) => x * Math.cos(turn) - z * Math.sin(turn);
      for (const id of partIds) {
        const [x, , z] = labelAnchor(id);
        const others = [toRight(-x, z), toRight(x, -z), toRight(-x, -z)];
        expect(toRight(x, z)).toBeGreaterThan(Math.max(...others));
      }
    }
  });

  it('parçanın yüksekliğinin ortasındadır', () => {
    const { bottom, top } = partSpecs.glass;
    expect(labelAnchor('glass')[1]).toBe((top - bottom) / 2);
  });
});

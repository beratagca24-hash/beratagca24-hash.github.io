import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { cues } from '../../src/scene/cues';
import { createMonogram } from '../../src/scene/object/geometry';
import { createModule } from '../../src/scene/object/module';
import { partIds, partSpecs } from '../../src/scene/object/parts';
import { createMaterials } from '../../src/scene/materials';
import { liftAmount } from '../../src/scene/timeline';

const materials = createMaterials();
const model = createModule(materials);

describe('nesne ölçüleri', () => {
  it.each(partIds)('%s belgedeki ölçüdedir', (id) => {
    const { size, bottom, top } = partSpecs[id];
    model.setExplode(0);
    model.root.updateMatrixWorld(true);
    const box = new Box3().setFromObject(model.parts[id], true);
    const extent = box.getSize(new Vector3());
    expect(extent.x).toBeCloseTo(size, 1);
    expect(extent.z).toBeCloseTo(size, 1);
    expect(box.min.y).toBeCloseTo(bottom, 1);
    // Plakanın üstündeki küçük bileşenler camın altında kalmalı.
    if (id === 'board') expect(box.max.y).toBeLessThan(partSpecs.glass.bottom);
    else expect(box.max.y).toBeCloseTo(top, 1);
  });

  it('harfler çip kapağına sığar', () => {
    const letters = createMonogram();
    letters.computeBoundingBox();
    const size = letters.boundingBox?.getSize(new Vector3());
    expect(size?.x).toBeLessThan(20);
    expect(size?.z).toBeCloseTo(8, 1);
    letters.dispose();
  });
});

describe('ayrılma', () => {
  it('hiçbir anda üst üste duran parçalar kesişmez', () => {
    const { frame, ...stacked } = partSpecs;
    const stack = Object.values(stacked).toSorted((a, b) => a.bottom - b.bottom);
    for (let step = 0; step <= 200; step += 1) {
      const offset = ({ lift, order }: { lift: number; order: number }) =>
        lift * liftAmount(step / 200, order);
      stack.slice(1).forEach((upper, index) => {
        const lower = stack[index];
        if (!lower) return;
        expect(upper.bottom + offset(upper)).toBeGreaterThanOrEqual(lower.top + offset(lower));
      });
      expect(frame.bottom + offset(frame)).toBeGreaterThanOrEqual(partSpecs.base.top);
    }
  });

  it('çerçevenin açıklığından geçen parçalar açıklığa sığar', () => {
    const { opening = 0 } = partSpecs.frame;
    for (const id of ['glass', 'chip', 'board', 'heatsink'] as const) {
      expect(partSpecs[id].size).toBeLessThan(opening);
    }
  });

  it('ayrık durumda çipin ortası çerçevenin altından görünür', () => {
    const { frame, chip } = partSpecs;
    for (const { polar, azimuth } of cues.filter(({ explode }) => explode === 1)) {
      const turn = (azimuth * Math.PI) / 180;
      // Çerçevenin ön alt kenarı, bakış yönünde merkezden bu kadar öndedir.
      const reach = frame.size / 2 / Math.max(Math.sin(turn), Math.cos(turn));
      const needed = reach * Math.tan(((90 - polar) * Math.PI) / 180);
      const gap = frame.bottom + frame.lift - (chip.top + chip.lift);
      expect(gap).toBeGreaterThan(needed);
    }
  });

  it('model parçaları tam ayrıkken belgedeki yüksekliğe taşır', () => {
    model.setExplode(1);
    for (const id of partIds) {
      const { bottom, lift } = partSpecs[id];
      expect(model.parts[id].position.y).toBeCloseTo(bottom + lift);
    }
  });
});

describe('bütçe', () => {
  it('çizim çağrısı ve üçgen sayısı telefon sınırındadır', () => {
    const { drawCalls, triangles } = model.cost();
    expect(drawCalls).toBeLessThanOrEqual(40);
    expect(triangles).toBeLessThanOrEqual(80_000);
  });
});

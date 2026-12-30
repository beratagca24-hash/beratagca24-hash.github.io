import type { BufferGeometry, Material, Object3D } from 'three';
import { BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, Vector3 } from 'three';
import type { SceneMaterials } from '../materials';
import { liftAmount } from '../timeline';
import type { PartId, QualityTier } from '../types';
import { createMonogram, createSlab } from './geometry';
import { partIds, partSpecs } from './parts';

interface Block {
  /** Merkezden kenara doğru uzaklık ve kenar boyunca konum (mm). */
  radial: number;
  along: number;
  /** Kenar boyunca, yukarı ve merkezden dışa doğru ölçü (mm). */
  size: readonly [along: number, up: number, radial: number];
}

const FIN_COUNT = 12;
const FIN_WIDTH = 1.6;
const FIN_BASE = 1.6;

const range = (count: number, step: number) =>
  Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * step);

// Plakanın bir kenarı; dört kenarda aynı düzen döndürülerek tekrarlanır.
const memoryChips: Block[] = range(2, 14).map((along) => ({
  radial: 20,
  along,
  size: [8.4, 1.4, 6],
}));
// Ortadaki yollar açık kalır.
const capacitors: Block[] = [-9, -6, -3, 3, 6, 9].map((along) => ({
  radial: 14.6,
  along,
  size: [0.9, 0.8, 1.6],
}));
const traces: Block[] = [
  ...[-12.6, -1.5, -0.5, 0.5, 1.5, 12.6].map((along): Block => ({
    radial: 19.5,
    along,
    size: [0.28, 0.05, 12],
  })),
  // Kenardaki temas uçları
  ...range(16, 2.6).map((along): Block => ({ radial: 26, along, size: [1.3, 0.05, 2] })),
];

/** İşlem modülünü kurar. Malzemeler dışarıdan gelir ve çağıran tarafından bırakılır. */
export function createModule(materials: SceneMaterials) {
  const root = new Group();
  const parts = Object.fromEntries(partIds.map((id) => [id, new Group()])) as Record<PartId, Group>;
  root.add(...Object.values(parts));

  const geometries: BufferGeometry[] = [];
  const instanced: InstancedMesh[] = [];
  const own = <T extends BufferGeometry>(geometry: T): T => {
    geometries.push(geometry);
    return geometry;
  };
  const unitBox = own(new BoxGeometry());

  function addSlab(
    parent: Object3D,
    options: Parameters<typeof createSlab>[0],
    face: Material,
    edge: Material,
  ) {
    const mesh = new Mesh(own(createSlab(options)), [face, edge]);
    parent.add(mesh);
    return mesh;
  }

  function addBoxes(parent: Object3D, matrices: readonly Matrix4[], material: Material): void {
    const mesh = new InstancedMesh(unitBox, material, matrices.length);
    matrices.forEach((matrix, index) => {
      mesh.setMatrixAt(index, matrix);
    });
    instanced.push(mesh);
    parent.add(mesh);
  }

  /** Blokları `floor` yüksekliğine oturtup dört kenarda tekrarlar. */
  const onFourSides = (blocks: readonly Block[], floor: number): Matrix4[] =>
    [0, 1, 2, 3].flatMap((side) =>
      blocks.map(({ radial, along, size: [width, height, depth] }) =>
        new Matrix4()
          .makeRotationY((side * Math.PI) / 2)
          .multiply(new Matrix4().makeTranslation(along, floor + height / 2, radial))
          .scale(new Vector3(width, height, depth)),
      ),
    );

  const heightOf = (id: PartId) => partSpecs[id].top - partSpecs[id].bottom;

  addSlab(
    parts.base,
    { size: partSpecs.base.size, height: heightOf('base'), radius: 8, bevel: 0.5 },
    materials.satin,
    materials.polished,
  );

  addSlab(
    parts.heatsink,
    { size: partSpecs.heatsink.size, height: FIN_BASE, radius: 2, bevel: 0.3 },
    materials.satin,
    materials.polished,
  );
  const finHeight = heightOf('heatsink') - FIN_BASE;
  const finPitch = (partSpecs.heatsink.size - FIN_WIDTH) / (FIN_COUNT - 1);
  addBoxes(
    parts.heatsink,
    range(FIN_COUNT, finPitch).map((x) =>
      new Matrix4()
        .makeScale(FIN_WIDTH, finHeight, partSpecs.heatsink.size - 4)
        .setPosition(x, FIN_BASE + finHeight / 2, 0),
    ),
    materials.brushed,
  );

  const boardHeight = heightOf('board');
  addSlab(
    parts.board,
    { size: partSpecs.board.size, height: boardHeight, radius: 4, bevel: 0.15 },
    materials.board,
    materials.trace,
  );
  addBoxes(parts.board, onFourSides(traces, boardHeight), materials.trace);
  addBoxes(
    parts.board,
    onFourSides([...memoryChips, ...capacitors], boardHeight),
    materials.component,
  );

  const substrate = 0.6;
  const monogramGap = 0.02;
  const lidHeight = heightOf('chip') - substrate - monogramGap;
  addSlab(
    parts.chip,
    { size: partSpecs.chip.size, height: substrate, radius: 1, bevel: 0.1 },
    materials.board,
    materials.trace,
  );
  const lid = addSlab(
    parts.chip,
    { size: partSpecs.chip.size - 3, height: lidHeight, radius: 2, bevel: 0.35 },
    materials.darkMetal,
    materials.polished,
  );
  lid.position.y = substrate;
  const monogram = new Mesh(own(createMonogram()), materials.polished);
  monogram.position.y = heightOf('chip');
  parts.chip.add(monogram);

  addSlab(
    parts.frame,
    {
      size: partSpecs.frame.size,
      height: heightOf('frame'),
      radius: 8,
      bevel: 0.4,
      opening: { size: partSpecs.frame.opening ?? 0, radius: 5 },
    },
    materials.satin,
    materials.polished,
  );

  const glass = addSlab(
    parts.glass,
    { size: partSpecs.glass.size, height: heightOf('glass'), radius: 4.8, bevel: 0.35 },
    materials.glass,
    materials.glassEdge,
  );

  return {
    root,
    parts,
    /** 0 kapalı, 1 tamamen ayrık. */
    setExplode(explode: number) {
      for (const id of partIds) {
        const { bottom, lift, order } = partSpecs[id];
        parts[id].position.y = bottom + lift * liftAmount(explode, order);
      }
    },
    setTier(tier: QualityTier) {
      glass.material =
        tier === 'low'
          ? [materials.simpleGlass, materials.simpleGlass]
          : [materials.glass, materials.glassEdge];
    },
    /** Nesnenin tek geçişteki çizim çağrısı ve üçgen sayısı. */
    cost() {
      let drawCalls = 0;
      let triangles = 0;
      root.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        const { geometry, material } = object as Mesh;
        const vertices = (geometry.index ?? geometry.getAttribute('position')).count;
        drawCalls += Array.isArray(material) ? geometry.groups.length : 1;
        triangles += (vertices / 3) * (object instanceof InstancedMesh ? object.count : 1);
      });
      return { drawCalls, triangles };
    },
    dispose() {
      for (const mesh of instanced) mesh.dispose();
      for (const geometry of geometries) geometry.dispose();
    },
  };
}

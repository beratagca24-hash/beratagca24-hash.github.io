import type { WebGLRenderer, WebGLRenderTarget } from 'three';
import {
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
} from 'three';
import { smoothstep } from './timeline';

const DISTANCE = 10;

interface Light {
  /** Işığın geldiği yön (derece): kameranın dönüşüyle aynı sıfırdan ölçülür. */
  azimuth: number;
  elevation: number;
  width: number;
  height: number;
  intensity: number;
  tint: readonly [red: number, green: number, blue: number];
}

const lights: readonly Light[] = [
  // Ana softbox, üst yüzlerin yansıttığı yönde
  {
    azimuth: 242,
    elevation: 47,
    width: 11,
    height: 7,
    intensity: 5,
    tint: [1, 0.97, 0.93],
  },
  // İki şerit, yan duvarlar ve pahlar için
  { azimuth: 118, elevation: 0, width: 2.4, height: 16, intensity: 5, tint: [0.88, 0.94, 1] },
  { azimuth: -28, elevation: -8, width: 2, height: 14, intensity: 3.5, tint: [1, 0.97, 0.93] },
  // Zeminden dönen zayıf ışık
  { azimuth: 45, elevation: -70, width: 14, height: 10, intensity: 0.35, tint: [0.9, 0.95, 1] },
];

/** Kenarlarına doğru sönen dikdörtgen ışık. */
function createLight({ azimuth, elevation, width, height, intensity, tint }: Light) {
  const geometry = new PlaneGeometry(width, height, 12, 12);
  const uv = geometry.getAttribute('uv');
  const colors: number[] = [];
  for (let index = 0; index < uv.count; index += 1) {
    const edge = Math.min(uv.getX(index), 1 - uv.getX(index), uv.getY(index), 1 - uv.getY(index));
    const strength = intensity * (0.15 + 0.85 * smoothstep(edge / 0.4));
    colors.push(...tint.map((channel) => channel * strength));
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));

  const mesh = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }));
  const theta = (azimuth * Math.PI) / 180;
  const phi = (elevation * Math.PI) / 180;
  mesh.position.set(
    DISTANCE * Math.cos(phi) * Math.sin(theta),
    DISTANCE * Math.sin(phi),
    DISTANCE * Math.cos(phi) * Math.cos(theta),
  );
  mesh.lookAt(0, 0, 0);
  return mesh;
}

/** Stüdyo ışığını ortam dokusuna çevirir. Dönen hedefi çağıran bırakır. */
export function createStudio(renderer: WebGLRenderer): WebGLRenderTarget {
  const scene = new Scene();
  scene.background = new Color().setScalar(0.035);
  const meshes = lights.map(createLight);
  scene.add(...meshes);

  const generator = new PMREMGenerator(renderer);
  try {
    return generator.fromScene(scene, 0.02, 0.1, DISTANCE * 3);
  } finally {
    generator.dispose();
    for (const { geometry, material } of meshes) {
      geometry.dispose();
      material.dispose();
    }
  }
}

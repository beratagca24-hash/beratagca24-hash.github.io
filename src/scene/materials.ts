import {
  AddEquation,
  CustomBlending,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  RepeatWrapping,
} from 'three';

const NOISE_SIZE = 128;

/** Fırça izi: bir yönde uzun, diğer yönde ince çizgiler. Her çalışmada aynı sonucu verir. */
function createBrushedNoise(): DataTexture {
  const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
  let seed = 1;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let row = 0; row < NOISE_SIZE; row += 1) {
    const streak = random();
    for (let column = 0; column < NOISE_SIZE; column += 1) {
      const value = 150 + 90 * streak + 15 * random();
      data.fill(value, (row * NOISE_SIZE + column) * 4, (row * NOISE_SIZE + column + 1) * 4);
    }
  }
  const texture = new DataTexture(data, NOISE_SIZE, NOISE_SIZE);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Rengi olmayan, yalnızca yansıması görünen cam. `transmission` ek çizim geçişi istediği için yok. */
function createGlass(opacity: number, roughness: number): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: 0x000000,
    roughness,
    specularIntensity: 0.5,
    transparent: true,
    opacity,
    depthWrite: false,
    // Yansıma saydamlıktan etkilenmez, arkası `opacity` kadar kararır.
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
}

export function createMaterials() {
  const brushedNoise = createBrushedNoise();
  const materials = {
    satin: new MeshStandardMaterial({ color: 0x8b9096, metalness: 1, roughness: 0.3 }),
    polished: new MeshStandardMaterial({ color: 0xd4d6d9, metalness: 1, roughness: 0.12 }),
    brushed: new MeshStandardMaterial({
      color: 0x9a9fa6,
      metalness: 1,
      roughness: 0.55,
      roughnessMap: brushedNoise,
    }),
    darkMetal: new MeshStandardMaterial({ color: 0x33363c, metalness: 1, roughness: 0.32 }),
    board: new MeshStandardMaterial({ color: 0x0c1614, roughness: 0.6 }),
    trace: new MeshStandardMaterial({ color: 0xa8977a, metalness: 1, roughness: 0.35 }),
    component: new MeshStandardMaterial({ color: 0x17191c, roughness: 0.45 }),
    glass: createGlass(0.08, 0.04),
    glassEdge: createGlass(0.3, 0.12),
    simpleGlass: new MeshStandardMaterial({
      color: 0xb4c6cf,
      roughness: 0.15,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  };

  return {
    ...materials,
    dispose() {
      for (const material of Object.values(materials)) material.dispose();
      brushedNoise.dispose();
    },
  };
}

export type SceneMaterials = ReturnType<typeof createMaterials>;

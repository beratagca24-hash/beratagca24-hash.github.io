import {
  ACESFilmicToneMapping,
  HalfFloatType,
  PerspectiveCamera,
  Scene,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { resolveStops, type SectionBox } from './cues';
import { createMaterials } from './materials';
import { createModule } from './object/module';
import { CLOSED_CENTER, OPEN_CENTER } from './object/parts';
import { createTierMonitor, pixelRatioLimit } from './quality';
import { createStudio } from './studio';
import { createLabels } from './labels';
import { clamp, damp, fitDistance, poseKeys, samplePose, type Pose, type Stop } from './timeline';
import type { QualityTier, SceneHandle, SceneOptions } from './types';

export type { PartId, QualityTier, SceneHandle, SceneOptions, SceneStats } from './types';

const FOV = 28;
const FOV_RADIANS = (FOV * Math.PI) / 180;
/** Kameranın önünde ve arkasında çizilen derinlik (mm); ayrık nesneyi de kapsar. */
const DEPTH = 120;
const DAMP_RATE = 9;
const FIRST_FRAME_SECONDS = 1 / 60;
const RESTORE_TIMEOUT_MS = 3000;
const MAX_LIGHT_TURN = (12 * Math.PI) / 180;

/** Hedefe bu kadar yaklaşınca hareket bitmiş sayılır ve çizim durur. */
const settled: Pose = {
  frame: 0.02,
  polar: 2e-4,
  azimuth: 2e-4,
  explode: 2e-4,
  shiftX: 2e-4,
  shiftY: 2e-4,
};

const emptyPose = (): Pose => ({
  frame: 1,
  polar: 0,
  azimuth: 0,
  explode: 0,
  shiftX: 0,
  shiftY: 0,
});

function createBloomComposer(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) {
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.16, 0.35, 1);
  const output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(output);
  return {
    composer,
    dispose() {
      bloom.dispose();
      output.dispose();
      composer.dispose();
    },
  };
}

/** İlk kare çizildiğinde çözülür. Hata veya iptal olursa reddedilir ve kaynak bırakmaz. */
export async function mountScene(options: SceneOptions): Promise<SceneHandle> {
  const { canvas, sections, labels, initialTier, adaptive = true, signal, onFatal } = options;
  signal.throwIfAborted();

  const cleanup: (() => void)[] = [];
  let disposed = false;
  function dispose(): void {
    if (disposed) return;
    disposed = true;
    for (const release of cleanup.reverse()) release();
  }

  try {
    const renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    cleanup.push(() => {
      renderer.dispose();
      renderer.forceContextLoss();
    });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    // Bloom birkaç geçiş çizer; sayaç kare başında elle sıfırlanır.
    renderer.info.autoReset = false;

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV);
    const materials = createMaterials();
    cleanup.push(() => {
      materials.dispose();
    });
    const model = createModule(materials);
    cleanup.push(() => {
      model.dispose();
    });
    scene.add(model.root);

    let studio = createStudio(renderer);
    scene.environment = studio.texture;
    cleanup.push(() => {
      studio.dispose();
    });

    let bloom: ReturnType<typeof createBloomComposer> | undefined;
    cleanup.push(() => bloom?.dispose());

    const labelLayer = labels ? createLabels(labels) : undefined;
    cleanup.push(() => labelLayer?.dispose());

    const monitor = createTierMonitor(initialTier);
    const boxes = new Map<string, SectionBox>();
    const target = emptyPose();
    const current = emptyPose();
    let stops: Stop[] = [];
    let tier = initialTier;
    let width = 0;
    let height = 0;
    let lightTurn = 0;
    let lightTurnTarget = 0;
    let request = 0;
    let lastTime = 0;
    let frames = 0;
    let started = false;
    let paused = false;
    let contextLost = false;

    function resize(): void {
      const ratio = Math.min(window.devicePixelRatio, pixelRatioLimit[tier]);
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      bloom?.composer.setPixelRatio(ratio);
      bloom?.composer.setSize(width, height);
    }

    function applyTier(next: QualityTier): void {
      tier = next;
      model.setTier(next);
      bloom?.dispose();
      bloom = next === 'high' ? createBloomComposer(renderer, scene, camera) : undefined;
      if (width > 0) resize();
    }

    function updateTarget(): void {
      if (stops.length > 0) samplePose(stops, window.scrollY, target);
    }

    function draw(): void {
      const { frame, polar, azimuth, explode, shiftX, shiftY } = current;
      const aspect = width / height;
      const distance = fitDistance(frame, FOV_RADIANS, aspect);
      const centerY = CLOSED_CENTER + (OPEN_CENTER - CLOSED_CENTER) * explode;
      camera.position.set(
        distance * Math.sin(polar) * Math.sin(azimuth),
        centerY + distance * Math.cos(polar),
        distance * Math.sin(polar) * Math.cos(azimuth),
      );
      camera.lookAt(0, centerY, 0);
      camera.aspect = aspect;
      camera.near = Math.max(1, distance - DEPTH);
      camera.far = distance + DEPTH;
      camera.setViewOffset(width, height, -shiftX * width, shiftY * height, width, height);

      model.setExplode(explode);
      labelLayer?.update(camera, model.parts, explode, width, height);
      scene.environmentRotation.y = lightTurn;

      renderer.info.reset();
      if (bloom) bloom.composer.render();
      else renderer.render(scene, camera);
      frames += 1;
    }

    /** Değerleri hedefe yaklaştırır. Hepsi oturduysa `true` döndürür. */
    function advance(seconds: number): boolean {
      let done = true;
      for (const key of poseKeys) {
        const value = damp(current[key], target[key], DAMP_RATE, seconds);
        const arrived = Math.abs(target[key] - value) < settled[key];
        current[key] = arrived ? target[key] : value;
        done &&= arrived;
      }
      const turn = damp(lightTurn, lightTurnTarget, DAMP_RATE, seconds);
      const arrived = Math.abs(lightTurnTarget - turn) < settled.azimuth;
      lightTurn = arrived ? lightTurnTarget : turn;
      return done && arrived;
    }

    function stop(): void {
      cancelAnimationFrame(request);
      request = 0;
      lastTime = 0;
    }

    function measureSpeed(milliseconds: number): void {
      const verdict = monitor.push(milliseconds);
      if (!adaptive || verdict === undefined) return;
      if (verdict === 'too-slow') {
        stop();
        paused = true;
        onFatal('too-slow');
      } else {
        applyTier(verdict);
      }
    }

    function tick(time: number): void {
      request = 0;
      if (lastTime > 0) measureSpeed(time - lastTime);
      else monitor.resume();
      if (disposed || paused) return;

      const done = advance(lastTime > 0 ? (time - lastTime) / 1000 : FIRST_FRAME_SECONDS);
      draw();
      if (done) {
        lastTime = 0;
      } else {
        lastTime = time;
        request = requestAnimationFrame(tick);
      }
    }

    function invalidate(): void {
      if (!started || disposed || paused || contextLost || request !== 0 || width === 0) return;
      request = requestAnimationFrame(tick);
    }

    /** Düzeni okur. Yalnızca başta ve boyut değişince çalışır, kare içinde çalışmaz. */
    function measure(): void {
      for (const [id, element] of sections) {
        const rect = element.getBoundingClientRect();
        boxes.set(id, { top: rect.top + window.scrollY, height: rect.height });
      }
      const sizeChanged = canvas.clientWidth !== width || canvas.clientHeight !== height;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (width === 0 || height === 0) {
        width = 0;
        stop();
        return;
      }
      // Sahne bir kutunun içindeyse duraklar yine ekranın boyuna göre hesaplanır.
      stops = resolveStops(boxes, Math.max(height, window.innerHeight), width / height);
      updateTarget();
      if (sizeChanged) {
        resize();
        // Boyut değişimi tuvali siler; boş kare görünmesin diye beklemeden çizilir.
        if (started && !paused && !contextLost) draw();
      }
      invalidate();
    }

    /** Shader'lar çizilecekleri hedefe göre derlenir; ana iş parçacığı bu sırada boştur. */
    async function compile(): Promise<void> {
      renderer.setRenderTarget(bloom ? bloom.composer.renderTarget1 : null);
      const compiled = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      await compiled;
    }

    const listeners = new AbortController();
    cleanup.push(() => {
      stop();
      listeners.abort();
    });
    const passive = { passive: true, signal: listeners.signal };

    window.addEventListener(
      'scroll',
      () => {
        updateTarget();
        invalidate();
      },
      passive,
    );
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener(
        'pointermove',
        (event) => {
          const position = clamp(event.clientX / window.innerWidth, 0, 1);
          lightTurnTarget = (position * 2 - 1) * MAX_LIGHT_TURN;
          invalidate();
        },
        passive,
      );
    }

    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    cleanup.push(() => {
      clearTimeout(restoreTimer);
    });
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        contextLost = true;
        stop();
        restoreTimer = setTimeout(() => {
          onFatal('context-lost');
        }, RESTORE_TIMEOUT_MS);
      },
      passive,
    );
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        clearTimeout(restoreTimer);
        contextLost = false;
        // Geometri ve dokular kendiliğinden yeniden yüklenir, çizilerek üretilenler yüklenmez.
        studio.dispose();
        studio = createStudio(renderer);
        scene.environment = studio.texture;
        applyTier(tier);
        invalidate();
      },
      passive,
    );

    applyTier(initialTier);
    measure();
    Object.assign(current, target);
    const observer = new ResizeObserver(measure);
    cleanup.push(() => {
      observer.disconnect();
    });
    observer.observe(canvas);
    observer.observe(document.body);

    await compile();
    signal.throwIfAborted();

    started = true;
    if (width > 0 && !contextLost) draw();
    invalidate();

    return {
      setPaused(next) {
        paused = next;
        if (paused) stop();
        else invalidate();
      },
      stats: () => ({
        frames,
        tier,
        frameTime: monitor.frameTime(),
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      }),
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

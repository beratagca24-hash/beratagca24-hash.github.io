import type { PartId, SceneHandle } from '../scene/types';
import { shouldLoad } from './scene-policy';

type SceneState = 'static' | 'loading' | 'running' | 'paused' | 'recovering' | 'fallback';

interface SceneElements {
  /** 3D açılınca yüksekliği değişen bölümler, sırasıyla. */
  page: readonly HTMLElement[];
  /** Canvas'ın ekleneceği öğe. */
  stage: HTMLElement;
  /** Kamera durağının adı -> bölüm. */
  sections: ReadonlyMap<string, HTMLElement>;
  /** Sahnenin çalışması için en az biri ekranda olması gereken öğeler; verilmezse `sections`. */
  watch?: readonly HTMLElement[];
  /** Parçalara bağlanan bağlantılar ve bulundukları bölüm. Yalnızca ana sayfadadır. */
  labels?: { parts: ReadonlyMap<PartId, HTMLElement>; section: HTMLElement };
}

const FAILED_KEY = 'sahne-acilamadi';
/** Beklerken statik görsel durur; süre, yavaş bağlantının da yetişeceği kadar uzundur. */
const LOAD_TIMEOUT_MS = 30_000;
/** Etikete klavyeyle gelindiğinde bölümün gösterilen noktası; parçalar burada tamamen ayrıktır. */
const LABELS_VISIBLE_AT = 0.8;

const root = document.documentElement;

/** Tarayıcı depolamayı kapattıysa sahne her sayfada yeniden denenir. */
function hasFailed(): boolean {
  try {
    return sessionStorage.getItem(FAILED_KEY) !== null;
  } catch {
    return false;
  }
}

function rememberFailure(): void {
  try {
    sessionStorage.setItem(FAILED_KEY, '1');
  } catch {
    // Saklanamaması hata değildir; sayfa aynı çalışır.
  }
}

/** Ekran kartıyla çalışan WebGL 2 var mı? Yazılımla çizen tarayıcıda sahne takılır. */
function supportsWebGL(): boolean {
  const context = document
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

function whenIdle(callback: () => void): void {
  const schedule = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 2000 });
    else setTimeout(callback, 200);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}

/** Bölüm yükseklikleri değişirken üst çubuğun hemen altında okunan yeri sabit tutar. */
function keepReadingPosition(sections: readonly HTMLElement[], change: () => void): void {
  const line = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  // Bağlantıyla gelinen bölüm tam bu çizgide başlar; 1 px pay yuvarlama farkı içindir.
  const current = sections.find((section) => section.getBoundingClientRect().bottom > line + 1);
  const before = current?.getBoundingClientRect();
  const atTop = window.scrollY === 0;
  change();
  if (!current || !before || atTop) return;
  const after = current.getBoundingClientRect();
  const read = Math.max(0, line - before.top);
  const target = before.top + read - (read / before.height) * after.height;
  window.scrollBy({ top: after.top - target, behavior: 'instant' });
}

export function initScene(elements: SceneElements): void {
  const { page, stage, sections, watch = [...sections.values()], labels } = elements;

  let state: SceneState = 'static';
  let handle: SceneHandle | undefined;
  let loading: AbortController | undefined;
  const visible = new Set<Element>();

  function setState(next: SceneState): void {
    state = next;
    root.dataset['sceneState'] = next;
    const expanded = next === 'running' || next === 'paused' || next === 'recovering';
    if (root.hasAttribute('data-scene-expanded') !== expanded) {
      keepReadingPosition(page, () => {
        root.toggleAttribute('data-scene-expanded', expanded);
      });
    }
  }

  /** `leaving`: ziyaretçi yükleme sürerken sayfadan ayrıldı; bu bir arıza değildir ve hatırlanmaz. */
  function giveUp(leaving = false): void {
    loading?.abort();
    loading = undefined;
    handle?.dispose();
    handle = undefined;
    stage.replaceChildren();
    if (!leaving) rememberFailure();
    setState('fallback');
  }

  function updatePaused(): void {
    if (!handle || state === 'recovering') return;
    const paused = document.hidden || visible.size === 0;
    handle.setPaused(paused);
    setState(paused ? 'paused' : 'running');
  }

  async function open(): Promise<void> {
    const controller = new AbortController();
    const { signal } = controller;
    loading = controller;
    setState('loading');

    const canvas = document.createElement('canvas');
    canvas.addEventListener('webglcontextlost', () => {
      if (handle) setState('recovering');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      if (!handle) return;
      state = 'running';
      updatePaused();
    });
    stage.replaceChildren(canvas);

    const timer = setTimeout(() => {
      giveUp();
    }, LOAD_TIMEOUT_MS);
    // Sayfadan ayrılınca tarayıcı yarım kalan indirmeyi hata olarak bildirebilir (Firefox).
    let leaving = false;
    const markLeaving = () => {
      leaving = true;
    };
    window.addEventListener('beforeunload', markLeaving);

    try {
      const { mountScene } = await import('../scene');
      const compact = window.matchMedia('(max-width: 64rem), (pointer: coarse)').matches;
      const mounted = await mountScene({
        canvas,
        sections,
        ...(labels && { labels: labels.parts }),
        initialTier: compact ? 'medium' : 'high',
        signal,
        onFatal: () => {
          giveUp();
        },
      });
      handle = mounted;
      loading = undefined;
      updatePaused();
    } catch {
      // Site 3D olmadan da eksiksizdir: neden ne olursa olsun statik görsel kalır.
      if (!signal.aborted) giveUp(leaving);
    } finally {
      clearTimeout(timer);
      window.removeEventListener('beforeunload', markLeaving);
    }
  }

  const failed = hasFailed();
  const load = shouldLoad({
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData:
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ??
      false,
    failed,
  });

  setState(failed ? 'fallback' : 'static');
  if (!load) return;

  labels?.section.addEventListener('focusin', (event) => {
    if (!handle || !(event.target instanceof HTMLAnchorElement)) return;
    if (!event.target.matches(':focus-visible')) return;
    const { top, height } = labels.section.getBoundingClientRect();
    const travel = Math.max(0, height - window.innerHeight);
    window.scrollTo({ top: window.scrollY + top + travel * LABELS_VISIBLE_AT });
  });

  document.addEventListener('visibilitychange', updatePaused);

  whenIdle(() => {
    if (!supportsWebGL()) return;

    // Sahne, izlenen öğelerden biri ekrana girince yüklenir; hepsi çıkınca durur.
    let pending = true;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
      if (pending && visible.size > 0) {
        pending = false;
        void open();
      }
      updatePaused();
    });
    for (const element of watch) observer.observe(element);
  });
}

import { expect, test, type Page } from '@playwright/test';
import { realURL, sampleURL } from '../../playwright.config';
import type { SceneStats } from '../../src/scene/types';
import { cues } from '../../src/scene/cues';

// Yazılımsal çizim yavaştır: burada durum, kaynak ve hata denetlenir, kare hızı ölçülmez.
test.describe.configure({ timeout: 120_000 });
test.use({ baseURL: sampleURL });

const PAGE = '/prototip/';

/** Sahnenin hatası olmayan sürücü ve tarayıcı notları. Fazla açık bağlam uyarısı bunlara girmez. */
const harmless = [
  // Chromium, yazılımsal çizim
  'GPU stall due to ReadPixels',
  'KHR_parallel_shader_compile',
  // Firefox: three'nin boş açıp sonradan çizdiği dokular, bağlamın kapanışta bilerek bırakılması
  'is incurring lazy initialization',
  'no further warnings will be reported for this WebGL context',
  'WebGL context was lost',
];

/** Sayfadaki hataları ve uyarıları toplar; test sonunda boş olmalıdır. */
function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    const text = message.text();
    if (harmless.some((note) => text.includes(note))) return;
    if (['error', 'warning'].includes(message.type())) problems.push(text);
  });
  return problems;
}

/** Sahne beklenmedik biçimde yedeğe geçtiyse nedenini de gösterir. */
const expectState = (page: Page, state: string) =>
  expect
    .poll(
      async () => {
        const actual = await page.locator('html').getAttribute('data-scene-state');
        if (actual !== 'fallback' || state === 'fallback') return actual;
        return `fallback: ${await page.locator('#olcum').innerText()}`;
      },
      { intervals: [100], timeout: 60_000 },
    )
    .toBe(state);

async function readStats(page: Page): Promise<SceneStats> {
  const value = await page.locator('#panel').getAttribute('data-stats');
  if (value === null) throw new Error('Sahne ölçümü yok');
  return JSON.parse(value) as SceneStats;
}

/** Kare sayacı bir saniye boyunca değişmeyene kadar bekler. */
async function waitForIdle(page: Page): Promise<number> {
  let last = -1;
  await expect
    .poll(
      async () => {
        const { frames } = await readStats(page);
        const idle = frames === last;
        last = frames;
        return idle;
      },
      { intervals: [1000], timeout: 60_000 },
    )
    .toBe(true);
  return last;
}

test('kaydırınca çizer, durunca hiç kare çizmez', async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto(`${PAGE}?kademe=low`);
  await expectState(page, 'running');
  const before = await waitForIdle(page);

  await page.evaluate(() => {
    window.scrollTo({ top: window.innerHeight * 2, behavior: 'instant' });
  });
  const after = await waitForIdle(page);
  expect(after).toBeGreaterThan(before);

  await page.waitForTimeout(2000);
  expect((await readStats(page)).frames).toBe(after);
  expect(problems).toEqual([]);
});

test('çizim bütçesi her kademede tutar', async ({ page }) => {
  for (const [tier, calls, triangles] of [
    ['low', 40, 80_000],
    ['medium', 40, 80_000],
    ['high', 60, 150_000],
  ] as const) {
    await page.goto(`${PAGE}?kademe=${tier}`);
    await expectState(page, 'running');
    const stats = await readStats(page);
    expect(stats.tier).toBe(tier);
    expect(stats.drawCalls).toBeLessThanOrEqual(calls);
    expect(stats.triangles).toBeLessThanOrEqual(triangles);
  }
});

test('art arda açılıp kapanınca GPU kaynağı birikmez', async ({ page }) => {
  // Yazılımsal çizimde her açılış 6-9 saniye sürer (CI'da ölçüldü), 19 açılış genel süreye sığmaz.
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 320, height: 480 });
  const problems = collectProblems(page);
  await page.goto(`${PAGE}?kademe=low`);
  await expectState(page, 'running');
  const first = await readStats(page);
  const toggle = page.locator('#ac-kapat');

  // Tarayıcılar 16 açık bağlamdan sonra uyarır; 18 tekrar bırakılmayan bağlamı ortaya çıkarır.
  for (let round = 0; round < 18; round += 1) {
    await toggle.click();
    await expectState(page, 'static');
    await expect(page.locator('canvas')).toHaveCount(0);
    const left = await readStats(page);
    expect(left.geometries).toBe(0);
    // three'nin sahneler arası paylaştığı tek ışık tablosu, bağlamla birlikte kapanır.
    expect(left.textures).toBeLessThanOrEqual(1);
    await toggle.click();
    await expectState(page, 'running');
  }

  const last = await readStats(page);
  expect(last.geometries).toBe(first.geometries);
  expect(last.textures).toBe(first.textures);
  expect(problems).toEqual([]);
});

// İlki sahne kurulmadan önce, ikincisi shader'lar derlenirken kapatır.
for (const [moment, delay] of [
  ['hemen', undefined],
  ['kurulum sırasında', 0],
] as const) {
  test(`açılırken ${moment} kapatılınca sahne açılmaz`, async ({ page }) => {
    const problems = collectProblems(page);
    await page.goto(`${PAGE}?kademe=low`);
    await expectState(page, 'running');
    await page.locator('#ac-kapat').click();
    await expectState(page, 'static');

    await page.evaluate(async (wait) => {
      const toggle = document.getElementById('ac-kapat');
      toggle?.click();
      if (document.documentElement.dataset['sceneState'] !== 'loading') {
        throw new Error('Sahne yüklenmeye başlamadı');
      }
      if (wait !== undefined) await new Promise((resolve) => setTimeout(resolve, wait));
      toggle?.click();
    }, delay);
    await page.waitForTimeout(2000);
    await expectState(page, 'static');
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

for (const restores of [true, false]) {
  test(`bağlam kaybolunca ${restores ? 'geri gelir' : 'yedeğe geçer'}`, async ({ page }) => {
    await page.goto(`${PAGE}?kademe=high`);
    await expectState(page, 'running');
    await waitForIdle(page);

    await page.evaluate((restore) => {
      const context = document.querySelector('canvas')?.getContext('webgl2');
      const extension = context?.getExtension('WEBGL_lose_context');
      if (!extension) throw new Error('WEBGL_lose_context desteklenmiyor');
      extension.loseContext();
      if (restore) {
        setTimeout(() => {
          extension.restoreContext();
        }, 500);
      }
    }, restores);
    await expectState(page, 'recovering');

    if (restores) {
      await expectState(page, 'running');
      const before = (await readStats(page)).frames;
      await page.evaluate(() => {
        window.scrollTo({ top: window.innerHeight, behavior: 'instant' });
      });
      expect(await waitForIdle(page)).toBeGreaterThan(before);
    } else {
      await expectState(page, 'fallback');
      await expect(page.locator('canvas')).toHaveCount(0);
    }
  });
}

test('prototip sayfası yayın çıktısında yoktur', async ({ request }) => {
  expect((await request.get(`${realURL}${PAGE}`)).status()).toBe(404);
});

const views = [
  { width: 360, height: 780, tier: 'medium' },
  { width: 1440, height: 900, tier: 'high' },
  { width: 1440, height: 900, tier: 'low' },
];
for (const { width, height, tier } of views) {
  test(`kamera durakları ${width} px ${tier} görüntüsü alınır`, async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'Görüntüler Chromium ve WebKit ile alınır');
    test.setTimeout(300_000);
    await page.setViewportSize({ width, height });
    await page.goto(`${PAGE}?kademe=${tier}`);
    await expectState(page, 'running');
    for (const [index, { section, position }] of cues.entries()) {
      await page.evaluate(
        ([id, progress]) => {
          const element = document.getElementById(id);
          if (!element) throw new Error(`#${id} bulunamadı`);
          const { top, height: size } = element.getBoundingClientRect();
          const travel = Math.max(0, size - window.innerHeight);
          window.scrollTo({ top: window.scrollY + top + progress * travel, behavior: 'instant' });
        },
        [section, position] as const,
      );
      await waitForIdle(page);
      await page.screenshot({
        path: `screenshots/sahne-${browserName}-${width}-${tier}-${index + 1}.png`,
      });
    }
  });
}

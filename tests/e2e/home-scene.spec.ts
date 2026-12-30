import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';
import { sampleURL } from '../../playwright.config';
import { pretendHardware } from './hardware';

// CI'da ekran kartı yoktur: sahnenin açılması için pretendHardware kullanılır.
test.describe.configure({ timeout: 120_000 });
test.use({ baseURL: sampleURL });

const expectState = (page: Page, state: string | RegExp) =>
  expect(page.locator('html')).toHaveAttribute('data-scene-state', state, { timeout: 60_000 });

/** Her kareyi 45 ms geciktirir: ekran kartı hızlı olsa da çizim "çok yavaş" sınırını (40 ms) aşar. */
const drawSlowly = (page: Page) =>
  page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) =>
      original((time) => {
        const end = performance.now() + 45;
        while (performance.now() < end);
        callback(time);
      });
  });

/** Sahne paketinin isteklerini sayar. */
function countSceneRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/\/scene\.[^/]+\.js$/.test(request.url())) requests.push(request.url());
  });
  return requests;
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

const poster = (page: Page) => page.locator('.poster');

async function scrollToSection(page: Page, stop: string, progress = 0): Promise<void> {
  await page.evaluate(
    ([name, part]) => {
      const section = document.querySelector(`[data-stop="${name}"]`);
      if (!section) throw new Error(`${name} bölümü yok`);
      const { top, height } = section.getBoundingClientRect();
      const travel = Math.max(0, height - window.innerHeight);
      window.scrollTo({ top: window.scrollY + top + travel * part, behavior: 'instant' });
    },
    [stop, progress] as const,
  );
}

test('uygun cihazda kendiliğinden yüklenir', async ({ page }) => {
  await pretendHardware(page);
  const requests = countSceneRequests(page);
  await page.goto('/');
  await expect.poll(() => requests.length, { timeout: 30_000 }).toBeGreaterThan(0);
  await expectState(page, /loading|running/);
});

test.describe('azaltılmış hareket', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('E-04: sahne paketi istenmez, statik görsel kalır', async ({ page }) => {
    await pretendHardware(page);
    const requests = countSceneRequests(page);
    await page.goto('/');
    await page.waitForTimeout(4000);
    expect(requests).toEqual([]);
    await expectState(page, 'static');
    await expect(poster(page)).toHaveCSS('opacity', '1');
  });
});

test('E-05: sahne paketi engellenince statik görsel kalır', async ({ page }) => {
  const errors = collectErrors(page);
  await pretendHardware(page);
  await page.route(/\/scene\.[^/]+\.js$/, (route) => route.abort());
  await page.goto('/');
  await expectState(page, 'fallback');
  await expect(poster(page)).toHaveCSS('opacity', '1');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Örnek Yazılım Projesi' })).toBeVisible();
  expect(errors).toEqual([]);

  // Aynı ziyarette yeniden denenmez.
  await page.unroute(/\/scene\.[^/]+\.js$/);
  const requests = countSceneRequests(page);
  await page.reload();
  await expectState(page, 'fallback');
  await page.waitForTimeout(2000);
  expect(requests).toEqual([]);
});

test('E-05: yükleme 30 saniyede bitmezse vazgeçilir', async ({ page }) => {
  const errors = collectErrors(page);
  await pretendHardware(page);
  await page.route(/\/scene\.[^/]+\.js$/, () => {
    // Yanıt hiç gelmez.
  });
  await page.goto('/');
  await expectState(page, 'loading');
  await expectState(page, 'fallback');
  expect(errors).toEqual([]);
});

for (const restores of [true, false]) {
  test(`E-06: bağlam kaybolunca ${restores ? 'sahne geri gelir' : 'statik görsele dönülür'}`, async ({
    page,
  }) => {
    await pretendHardware(page);
    await page.goto('/');
    await expectState(page, 'running');
    await page.evaluate((restore) => {
      const extension = document
        .querySelector('canvas')
        ?.getContext('webgl2')
        ?.getExtension('WEBGL_lose_context');
      if (!extension) throw new Error('WEBGL_lose_context desteklenmiyor');
      extension.loseContext();
      if (restore) {
        setTimeout(() => {
          extension.restoreContext();
        }, 1000);
      }
    }, restores);
    await expectState(page, 'recovering');
    await expect(poster(page)).toHaveCSS('opacity', '1');
    await expectState(page, restores ? 'running' : 'fallback');
  });
}

test('sürekli yavaş çizimde kademe iner, sonra statik görsele dönülür', async ({ page }) => {
  test.setTimeout(300_000);
  await pretendHardware(page);
  await drawSlowly(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await expectState(page, 'running');
  // Kaydırma sürdükçe her kademe 60 karede elenir.
  await page.evaluate(async () => {
    const root = document.documentElement;
    for (let step = 0; root.dataset['sceneState'] !== 'fallback'; step += 1) {
      window.scrollTo({ top: (step % 2) * window.innerHeight * 3, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  });
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(poster(page)).toHaveCSS('opacity', '1');
});

test("yükleme sürerken sayfadan ayrılmak 3D'yi kapatmaz", async ({ page }) => {
  await pretendHardware(page);
  const pending: Route[] = [];
  await page.route(/\/scene\.[^/]+\.js$/, (route) => {
    pending.push(route);
  });
  await page.goto('/projeler/');
  await expectState(page, 'loading');
  await expect.poll(() => pending.length).toBeGreaterThan(0);
  // Firefox'un sırası: ayrılma başlar, yarım kalan indirme hata verir, sonra yeni sayfa gelir.
  await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')));
  await Promise.all(pending.map((route) => route.abort()));
  await expectState(page, 'fallback');
  await page.unroute(/\/scene\.[^/]+\.js$/);
  await page.goto('/hakkimda/');
  await expectState(page, 'running');
});

test('sahne bölümleri ekrandan çıkınca durur, dönünce sürer', async ({ page }) => {
  await pretendHardware(page);
  await page.goto('/projeler/');
  await page.goto('/');
  await expectState(page, 'running');
  // Yalnızca sahnesi olmayan bölümlerin göründüğü bir ekran
  await page.setViewportSize({ width: 390, height: 300 });
  await page.evaluate(() => {
    const top = document.getElementById('yarismalar')?.getBoundingClientRect().top ?? 0;
    window.scrollTo({ top: window.scrollY + top, behavior: 'instant' });
  });
  await expectState(page, 'paused');
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await expectState(page, 'running');
});

test.describe('diğer sayfalar', () => {
  for (const path of [
    '/hakkimda/',
    '/projeler/',
    '/projeler/ornek-yazilim/',
    '/yarismalar/',
    '/yarismalar/ornek-yarisma/',
    '/404.html',
  ]) {
    test(`${path} sahnesi açılır ve yazıların üstüne binmez`, async ({ page }) => {
      const errors = collectErrors(page);
      await pretendHardware(page);
      await page.goto(path);
      const stage = page.locator('#sahne');
      await stage.scrollIntoViewIfNeeded();
      await expectState(page, 'running');
      await expect(poster(page)).toHaveCSS('opacity', '0');
      const covered = await page.evaluate(() => {
        const box = document.getElementById('sahne')?.getBoundingClientRect();
        if (!box) throw new Error('Sahne kutusu yok');
        return [...document.querySelectorAll('main :is(h1, h2, h3, p, li, dt, dd)')]
          .filter((element) => {
            const { left, right, top, bottom } = element.getBoundingClientRect();
            return (
              right > left &&
              left < box.right - 1 &&
              right > box.left + 1 &&
              top < box.bottom - 1 &&
              bottom > box.top + 1
            );
          })
          .map((element) => element.textContent.trim().slice(0, 60));
      });
      expect(covered).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('sahne kutusu ekrandan çıkınca durur, dönünce sürer', async ({ page }) => {
    await pretendHardware(page);
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto('/projeler/');
    await expectState(page, 'running');
    await page.evaluate(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    });
    await expectState(page, 'paused');
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await expectState(page, 'running');
  });

  test('sahne açılamayınca statik görsel kendi kutusunda kalır', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('sahne-acilamadi', '1');
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/hakkimda/');
    await expectState(page, 'fallback');
    await expect(poster(page)).toHaveCSS('opacity', '1');
    const image = await poster(page).locator('img').boundingBox();
    const title = await page.getByRole('heading', { level: 1 }).boundingBox();
    if (!image || !title) throw new Error('Görsel veya başlık yok');
    // Nesne, kare görselin üstten %76'sında biter.
    expect(image.y + image.height * 0.76).toBeLessThanOrEqual(title.y);
  });
});

test('3D kapanınca okunan bölüm yerinde kalır', async ({ page }) => {
  await pretendHardware(page);
  await page.goto('/');
  await expectState(page, 'running');
  await page.evaluate(() => {
    document.getElementById('projeler')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  const top = () =>
    page.evaluate(() => document.getElementById('projeler')?.getBoundingClientRect().top ?? NaN);
  const before = await top();
  await page.evaluate(() => {
    document
      .querySelector('canvas')
      ?.getContext('webgl2')
      ?.getExtension('WEBGL_lose_context')
      ?.loseContext();
  });
  await expectState(page, 'fallback');
  expect(Math.abs((await top()) - before)).toBeLessThan(2);
});

test.describe('parça etiketleri', () => {
  const names = ['Hakkımda', 'Projeler', 'Teknolojiler', 'Yarışmalar'];

  /** Etiketler görününce ekrandaki yerlerini okur. */
  async function labelBoxes(page: Page) {
    const region = page.getByRole('region', { name: 'Bölümler' });
    const boxes = [];
    for (const name of names) {
      const link = page.getByRole('link', { name, exact: true });
      const item = region.getByRole('listitem').filter({ has: link });
      await expect(item).toHaveCSS('opacity', '1', { timeout: 60_000 });
      const box = await item.locator('div').boundingBox();
      if (!box) throw new Error(`${name} etiketi görünmüyor`);
      boxes.push({ name, ...box });
    }
    return boxes;
  }

  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [844, 390],
    [1024, 768],
    [1440, 900],
  ] as const) {
    test(`${width}×${height} ekranda sığar ve çakışmaz`, async ({ page }) => {
      await pretendHardware(page);
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await expectState(page, 'running');
      await scrollToSection(page, 'bolumler', 0.8);
      const boxes = await labelBoxes(page);

      for (const [index, box] of boxes.entries()) {
        expect(box.x, box.name).toBeGreaterThanOrEqual(0);
        expect(box.y, box.name).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, box.name).toBeLessThanOrEqual(width);
        expect(box.y + box.height, box.name).toBeLessThanOrEqual(height);
        for (const other of boxes.slice(index + 1)) {
          const apart =
            box.x + box.width <= other.x ||
            other.x + other.width <= box.x ||
            box.y + box.height <= other.y + 0.5 ||
            other.y + other.height <= box.y + 0.5;
          expect(apart, `${box.name} ve ${other.name} çakışıyor`).toBe(true);
        }
      }
    });
  }

  test('gerçek bağlantıdır ve erişilebilirlik ihlali içermez', async ({ page }) => {
    await pretendHardware(page);
    await page.goto('/');
    await expectState(page, 'running');
    await scrollToSection(page, 'bolumler', 0.8);
    await labelBoxes(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations).toEqual([]);
    await page
      .getByRole('region', { name: 'Bölümler' })
      .getByRole('link', { name: 'Projeler', exact: true })
      .click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projeler');
  });

  test('klavyeyle gelinen etiket görünür olur', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Fiziksel klavye senaryosu');
    await pretendHardware(page);
    await page.goto('/');
    await expectState(page, 'running');
    const region = page.getByRole('region', { name: 'Bölümler' });
    const first = region.getByRole('link', { name: 'Hakkımda', exact: true });
    await page.locator('[data-stop="hero"]').getByRole('link').last().focus();
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await labelBoxes(page);
    await expect(first).toBeInViewport();
  });
});

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [768, 1024],
] as const) {
  test(`${width}×${height} ilk ekranda ad nesnenin altında başlar`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const name = await page.getByRole('heading', { level: 1 }).boundingBox();
    const image = await poster(page).locator('img').boundingBox();
    if (!name || !image) throw new Error('Ad veya statik görsel yok');
    // Nesne, kare görselin üstten %76'sında biter; sahne de aynı yerde çizilir.
    expect(name.y).toBeGreaterThanOrEqual(image.y + image.height * 0.76);
  });
}

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [1440, 900],
] as const) {
  test(`FR-01: ${width}×${height} ilk ekranda ad ve eylemler görünür`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('link', { name: 'Projeleri incele' })).toBeInViewport({ ratio: 1 });
  });
}

for (const [width, height] of [
  [360, 780],
  [1440, 900],
] as const) {
  test(`ana sayfa sahnesi ${width} px görüntüsü alınır`, async ({ page, browserName }) => {
    test.skip(browserName === 'firefox', 'Görüntüler Chromium ve WebKit ile alınır');
    await pretendHardware(page);
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expectState(page, 'running');
    for (const [stop, progress] of [
      ['hero', 0],
      ['tanitim', 0],
      ['bolumler', 0.8],
      ['iletisim', 0],
    ] as const) {
      // İlk görüntü, sayfanın açıldığı andır; üst çubuk yüzünden hero ekranın tepesinde başlamaz.
      if (stop !== 'hero') await scrollToSection(page, stop, progress);
      await page.waitForTimeout(6000);
      await page.screenshot({ path: `screenshots/3d-ana-${browserName}-${width}-${stop}.png` });
    }
  });
}

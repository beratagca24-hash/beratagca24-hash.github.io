import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { realURL, sampleURL } from '../../playwright.config';

/** Kapalı bölümlerin içi de denetlensin. */
const openDetails = (page: Page) =>
  page.locator('details').evaluateAll((all) => {
    for (const details of all) details.setAttribute('open', '');
  });

const sites = [
  {
    name: 'yayın içeriği',
    baseURL: realURL,
    paths: [
      '/',
      '/hakkimda/',
      '/projeler/',
      '/projeler/flashforge/',
      '/projeler/pckod-pos/',
      '/projeler/marin/',
      '/projeler/galerimden/',
      '/404.html',
    ],
  },
  {
    name: 'örnek içerik',
    baseURL: sampleURL,
    paths: [
      '/',
      '/hakkimda/',
      '/projeler/',
      '/projeler/ornek-yazilim/',
      '/projeler/ornek-arastirma/',
      '/yarismalar/',
      '/yarismalar/ornek-yarisma/',
      '/404.html',
    ],
  },
];

for (const { name, baseURL, paths } of sites) {
  test.describe(name, () => {
    test.use({ baseURL });

    for (const path of paths) {
      test(`${path} erişilebilirlik ihlali içermez`, async ({ page }) => {
        await page.goto(path);
        await openDetails(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations).toEqual([]);
      });

      test(`E-09: ${path} 320 px genişlikte taşmaz`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto(path);
        await openDetails(page);
        // .page taşmayı kırptığı için belge genişliği yerine öğelerin kendisi ölçülür.
        // Afişteki ekran görüntüsü tasarım gereği kendi çerçevesinden taşar ve orada kırpılır.
        const overflowing = await page.evaluate(() =>
          [...document.querySelectorAll('.page *:not(.art > .cover)')]
            .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 0.5)
            .map((element) => element.outerHTML.slice(0, 80)),
        );
        expect(overflowing).toEqual([]);
      });

      test(`E-08: ${path} içinde klavyeyle sayfa sırasında gezilir`, async ({ page, isMobile }) => {
        test.skip(isMobile, 'Fiziksel klavye senaryosu');
        // 3D açıkken etiketler parçaları izler; onların klavye testi home-scene.spec.ts'dedir.
        await page.addInitScript(() => {
          sessionStorage.setItem('sahne-acilamadi', '1');
        });
        await page.goto(path);
        await openDetails(page);
        const stops = await page.locator('a[href], summary, [tabindex="0"]').all();
        expect(stops.length).toBeGreaterThan(0);
        for (const stop of stops) {
          await page.keyboard.press('Tab');
          await expect(stop).toBeFocused();
        }
      });
    }

    test('E-11: iç bağlantılar var olan sayfa ve bölümlere gider', async ({ page, request }) => {
      const internal = new Set<string>();
      for (const path of paths) {
        await page.goto(path);
        const hrefs = await page
          .locator('a[href]')
          .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
        for (const href of hrefs) if (new URL(href).origin === baseURL) internal.add(href);
      }
      expect(internal.size).toBeGreaterThan(0);
      for (const href of internal) {
        const { hash } = new URL(href);
        const response = await request.get(href);
        expect(response.status(), href).toBe(200);
        if (hash) expect(await response.text(), href).toContain(`id="${hash.slice(1)}"`);
      }
    });
  });
}

test('E-10: bilinmeyen adres özel 404 sayfasını gösterir', async ({ page }) => {
  const response = await page.goto('/boyle-bir-sayfa-yok/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bu sayfa bulunamadı');
  await page.getByRole('link', { name: 'Ana sayfaya dön' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Berat Ağca');
});

test('E-08: ilk odak içeriğe geçme bağlantısıdır', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Fiziksel klavye senaryosu');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'İçeriğe geç' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('Türkçe karakterler Archivo ile çizilir', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() =>
    [...document.fonts]
      .filter((font) => font.family.includes('Archivo') && font.status === 'loaded')
      .map((font) => font.unicodeRange),
  );
  // ğ (U+011F) latin-ext, a (U+0061) latin alt kümesindedir.
  expect(loaded.length).toBeGreaterThanOrEqual(2);
  expect(await page.evaluate(() => document.fonts.check('16px "Archivo Variable"', 'ğışĞİŞ'))).toBe(
    true,
  );
});

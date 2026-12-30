import { expect, test } from '@playwright/test';
import { realURL, sampleURL } from '../../playwright.config';

// Statik görselin kaynağını üretir. Sahne değişince screenshots çıktısındaki poster-*.png
// dosyaları src/assets altına kopyalanır (docs/ui-guidelines.md Bölüm 5).
// Çekim için eklenen stil, sitenin CSP'sine takılmasın diye denetim burada kapalıdır.
test.use({ baseURL: sampleURL, deviceScaleFactor: 2, bypassCSP: true });

// Hero durağında nesne geniş ekranda %20 sağa, dar ekranda %20 yukarı kayar (src/scene/cues.ts).
// Kesit, ekranın dar kenarı kadar bir karedir ve nesneyi ortalar; ana sayfa aynı kareyi yerleştirir.
const posters = [
  {
    name: 'wide',
    viewport: { width: 1800, height: 1000 },
    clip: { x: 760, y: 0, width: 1000, height: 1000 },
  },
  {
    name: 'tall',
    viewport: { width: 430, height: 930 },
    clip: { x: 0, y: 64, width: 430, height: 430 },
  },
];

for (const { name, viewport, clip } of posters) {
  test(`statik görsel (${name}) sahneden alınır`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Kaynak görsel tek tarayıcıdan alınır');
    test.setTimeout(180_000);
    await page.setViewportSize(viewport);
    await page.goto('/prototip/?kademe=high');
    await expect(page.locator('html')).toHaveAttribute('data-scene-state', 'running', {
      timeout: 120_000,
    });
    await page.addStyleTag({
      content: 'header, footer, main > :not(#sahne) { visibility: hidden !important; }',
    });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `screenshots/poster-${name}.png`, clip });
  });
}

// Paylaşım önizlemesi, yayınlanan ana sayfanın 3D'siz ilk ekranıdır. Ad veya tanıtım değişince
// screenshots/paylasim.jpg dosyası public/ altına kopyalanır.
test.describe('paylaşım önizlemesi', () => {
  test.use({ baseURL: realURL, deviceScaleFactor: 1, viewport: { width: 1200, height: 630 } });

  test('ana sayfadan alınır', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Kaynak görsel tek tarayıcıdan alınır');
    await page.addInitScript(() => {
      sessionStorage.setItem('sahne-acilamadi', '1');
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: 'header, .actions { visibility: hidden !important; }' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: 'screenshots/paylasim.jpg', type: 'jpeg', quality: 88 });
  });
});

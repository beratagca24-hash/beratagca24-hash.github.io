import { test } from '@playwright/test';
import { sampleURL } from '../../playwright.config';

// Karşılaştırma yapmaz; CI görüntüleri gözle inceleme için saklar.
const pages = {
  'ana-sayfa': '/',
  hakkimda: '/hakkimda/',
  projeler: '/projeler/',
  proje: '/projeler/ornek-yazilim/',
  yarismalar: '/yarismalar/',
  yarisma: '/yarismalar/ornek-yarisma/',
};

test.use({ baseURL: sampleURL });

for (const width of [360, 1440]) {
  for (const [name, path] of Object.entries(pages)) {
    test(`${name} ${width} px görüntüsü alınır`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'Görüntüler tek tarayıcıdan alınır');
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `screenshots/${name}-${width}.png`, fullPage: true });
    });
  }
}

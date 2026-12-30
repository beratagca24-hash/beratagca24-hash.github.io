import { expect, test } from '@playwright/test';
import { realURL, sampleURL } from '../../playwright.config';
import { pretendHardware } from './hardware';

const siteURL = 'https://beratagca24-hash.github.io';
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
      '/projeler/kapali-kod/',
      '/yarismalar/',
      '/yarismalar/ornek-yarisma/',
      '/yarismalar/taslak-projeli/',
    ],
  },
];

for (const { name, baseURL, paths } of sites) {
  test.describe(name, () => {
    test.use({ baseURL });

    test('E-13: site haritası yayındaki bütün sayfaları ve yalnızca onları içerir', async ({
      request,
    }) => {
      const robots = await (await request.get('/robots.txt')).text();
      expect(robots).toContain(`Sitemap: ${siteURL}/sitemap.xml`);
      const xml = await (await request.get('/sitemap.xml')).text();
      const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
      expect(listed.toSorted()).toEqual(paths.map((path) => siteURL + path).toSorted());
    });

    test('her sayfanın kendi başlığı, açıklaması ve paylaşım bilgisi vardır', async ({ page }) => {
      // Yalnızca başlık bilgisi okunur; ekran kartsız tarayıcıda sahnenin açılması beklenmez.
      await page.addInitScript(() => {
        sessionStorage.setItem('sahne-acilamadi', '1');
      });
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      for (const path of paths) {
        await page.goto(path);
        const tags = await page
          .locator('head meta')
          .evaluateAll((elements) =>
            Object.fromEntries(
              elements.map((element) => [
                element.getAttribute('property') ?? element.getAttribute('name') ?? '',
                element.getAttribute('content') ?? '',
              ]),
            ),
          );
        titles.add(await page.title());
        descriptions.add(tags['description'] ?? '');
        expect(tags['description'], path).toBeTruthy();
        expect(tags['og:title'], path).toBeTruthy();
        expect(tags, path).toMatchObject({
          'og:url': siteURL + path,
          'og:description': tags['description'],
          'og:image': `${siteURL}/paylasim.jpg`,
        });
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', siteURL + path);
      }
      expect(titles.size).toBe(paths.length);
      expect(descriptions.size).toBe(paths.length);
    });

    test('E-12: CSP ihlali olmaz ve başka siteye istek yapılmaz', async ({ page }) => {
      // Sahne her sayfada açılır; ekran kartsız tarayıcıda sayfa başına birkaç saniye sürer.
      test.setTimeout(120_000);
      const violations: string[] = [];
      const external: string[] = [];
      await page.exposeFunction('reportViolation', (text: string) => {
        violations.push(text);
      });
      await pretendHardware(page);
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          const report = (window as unknown as { reportViolation: (text: string) => void })
            .reportViolation;
          report(`${event.violatedDirective} ${event.blockedURI} ${event.sample}`);
        });
      });
      page.on('request', (request) => {
        const url = new URL(request.url());
        if (url.protocol.startsWith('http') && url.origin !== baseURL) external.push(url.href);
      });
      for (const path of [...paths, '/404.html']) {
        await page.goto(path, { waitUntil: 'networkidle' });
        await expect(
          page.locator('meta[http-equiv="content-security-policy" i]'),
          path,
        ).toHaveAttribute('content', /default-src 'none'.*script-src/);
        expect(violations, path).toEqual([]);
      }
      expect(external).toEqual([]);
    });
  });
}

test('CSP yabancı betiği engeller', async ({ page }) => {
  await page.goto('/');
  const ran = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'document.documentElement.dataset.injected = "1"';
    document.head.append(script);
    return document.documentElement.dataset['injected'] !== undefined;
  });
  expect(ran).toBe(false);
});

test('paylaşım görseli 1200×630 JPEG dosyasıdır', async ({ page, request }) => {
  const response = await request.get('/paylasim.jpg');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/jpeg');
  expect((await response.body()).length).toBeLessThan(300_000);
  await page.goto('/');
  const size = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/paylasim.jpg';
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  });
  expect(size).toEqual([1200, 630]);
});

test.describe('yapılandırılmış veri', () => {
  test.use({ baseURL: sampleURL });

  for (const [path, type, name] of [
    ['/', 'Person', 'Örnek Kişi'],
    ['/projeler/ornek-yazilim/', 'CreativeWork', 'Örnek Yazılım Projesi'],
  ] as const) {
    test(`${path} ${type} kaydı içerir`, async ({ page }) => {
      await page.goto(path);
      const json = await page.locator('script[type="application/ld+json"]').textContent();
      expect(JSON.parse(json ?? '')).toMatchObject({
        '@context': 'https://schema.org',
        '@type': type,
        name,
        url: siteURL + path,
      });
    });
  }
});

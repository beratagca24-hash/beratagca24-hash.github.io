import { expect, test } from '@playwright/test';
import { realURL, sampleURL } from '../../playwright.config';

test.describe('örnek içerik', () => {
  test.use({ baseURL: sampleURL });

  test("E-01: ana sayfadan CV'ye ve iletişime tek tıklamayla ulaşılır", async ({
    page,
    request,
  }) => {
    await page.goto('/');
    const cv = page.getByRole('navigation').getByRole('link', { name: 'CV', exact: true });
    await expect(cv).toBeInViewport();
    const response = await request.get((await cv.getAttribute('href')) ?? '');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');

    const contact = page.getByRole('region', { name: 'İletişim' });
    await expect(contact.getByRole('link', { name: 'E-posta gönder' })).toHaveAttribute(
      'href',
      'mailto:ornek@example.com',
    );
    await expect(contact.getByRole('link', { name: 'LinkedIn profilim' })).toBeVisible();
    await expect(contact.getByRole('link').locator('img')).toHaveCount(3);
    await expect(contact.getByText('ornek@example.com')).toHaveCount(0);
  });

  test('özgeçmiş eğitim, deneyim ve sertifikaları gösterir', async ({ page }) => {
    await page.goto('/hakkimda/');
    const education = page.getByRole('region', { name: 'Eğitim' });
    await expect(education.getByRole('heading', { level: 3 })).toHaveText([
      'Örnek Üniversitesi',
      'Örnek Lisesi',
    ]);
    await expect(education.getByText('Eylül 2023 – Haziran 2027')).toBeVisible();
    const experience = page.getByRole('region', { name: 'Deneyim' });
    await expect(experience.getByRole('heading', { name: 'Yazılım stajyeri' })).toBeVisible();
    await expect(experience.getByText('Temmuz 2025 – Ağustos 2025')).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Sertifikalar' }).getByRole('link', {
        name: 'Sertifikayı gör',
      }),
    ).toHaveAttribute('href', 'https://example.com/sertifika');
  });

  test('E-02: proje listesinden detaya gidilir ve geri dönülür', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation').getByRole('link', { name: 'Projeler' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projeler');
    await page.getByRole('main').getByRole('link', { name: 'Örnek Yazılım Projesi' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Örnek Yazılım Projesi');
    await expect(page).toHaveTitle('Örnek Yazılım Projesi | Örnek Kişi');
    await expect(page.getByText('Şubat 2025 – Haziran 2025')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projeler');
  });

  test('proje listesi sıralıdır ve taslak içermez', async ({ page }) => {
    await page.goto('/projeler/');
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
      'Örnek Yazılım Projesi',
      'Örnek Araştırma Projesi',
      'Kodu Kapalı Örnek',
    ]);
  });

  test('ana sayfa yalnızca öne çıkan projeleri gösterir', async ({ page }) => {
    await page.goto('/');
    const featured = page.getByRole('region', { name: 'Öne çıkan projeler' });
    await expect(featured.getByRole('heading', { level: 3 })).toHaveText([
      'Örnek Yazılım Projesi',
      'Örnek Araştırma Projesi',
    ]);
  });

  test('sayfa sonundaki hızlı bağlantılar bütün bölümlere gider', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('list', { name: 'Sayfalar' }).getByRole('link')).toHaveText([
      'Ana sayfa',
      'Projeler',
      'Yarışmalar',
      'Hakkımda',
      'Teknolojiler',
    ]);
    await expect(footer.getByRole('list', { name: 'İletişim' }).getByRole('link')).toHaveText([
      'E-posta',
      'LinkedIn',
      'GitHub',
    ]);
    const accounts = footer.getByRole('list', { name: 'Hesaplarım' });
    for (const [name, href] of [
      ['E-posta', 'mailto:ornek@example.com'],
      ['LinkedIn', /^https:/],
      ['GitHub', /^https:/],
    ] as const) {
      await expect(accounts.getByRole('link', { name })).toHaveAttribute('href', href);
    }
    await footer.getByRole('link', { name: 'Örnek Yazılım Projesi' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Örnek Yazılım Projesi');
  });

  test('araştırma projesi programını, durumunu ve kanıtını gösterir', async ({ page }) => {
    await page.goto('/projeler/');
    await expect(page.getByText('Araştırma · Örnek Destek Programı')).toBeVisible();
    await page.goto('/projeler/ornek-arastirma/');
    await expect(page.getByText('Yürütülüyor')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kanıtı gör' })).toHaveAttribute(
      'href',
      'https://example.com/kabul',
    );
    await expect(page.getByText('Kod paylaşıma kapalı')).toHaveCount(0);
  });

  test('kodu kapalı projede ölü düğme yerine açıklama vardır', async ({ page }) => {
    await page.goto('/projeler/kapali-kod/');
    await expect(page.getByText('Kod paylaşıma kapalı')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kodu incele' })).toHaveCount(0);
  });

  test('yarışma ve projesi birbirine bağlanır', async ({ page }) => {
    await page.goto('/yarismalar/ornek-yarisma/');
    await expect(page.getByText('Finalist')).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'Örnek Yazılım Projesi' }).click();
    await expect(page.getByRole('link', { name: 'Örnek Yarışma' })).toBeVisible();
  });

  test('taslak projeye sayfa ve bağlantı üretilmez', async ({ page, request }) => {
    expect((await request.get('/projeler/gizli-taslak/')).status()).toBe(404);
    await page.goto('/yarismalar/taslak-projeli/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Taslak Projeli Yarışma');
    await expect(page.getByText('İlgili proje')).toHaveCount(0);
    await expect(page.getByText('Gizli Taslak')).toHaveCount(0);
  });

  test('teknolojiler kullanıldıkları projeye bağlanır', async ({ page }) => {
    await page.goto('/hakkimda/');
    const row = page.getByRole('listitem').filter({ hasText: 'SQLite' });
    await expect(row.getByRole('link', { name: 'Örnek Yazılım Projesi' })).toBeVisible();
  });

  test.describe('JavaScript kapalı', () => {
    test.use({ javaScriptEnabled: false });

    test('E-03: içerik ve bağlantılar görünür', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'Örnek Yazılım Projesi' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Örnek Yarışma' })).toBeVisible();
      await expect(
        page.getByRole('main').getByRole('link', { name: 'GitHub profilim' }),
      ).toBeVisible();
    });
  });
});

test.describe('yayın içeriği', () => {
  test.use({ baseURL: realURL });

  test('projeler sırasıyla listelenir, taslaklar yayında yoktur', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation').getByRole('link')).toHaveText([
      'Projeler',
      'Hakkımda',
      'CV',
    ]);
    await expect(
      page.getByRole('region', { name: 'Öne çıkan projeler' }).getByRole('heading', { level: 3 }),
    ).toHaveText(['FlashForge', 'PcKod POS', 'Marin']);
    await page.goto('/projeler/');
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
      'FlashForge',
      'PcKod POS',
      'Marin',
      'Galerimden',
    ]);
    for (const path of [
      '/projeler/civarda/',
      '/projeler/seller-system/',
      '/projeler/kariyercraft/',
      '/yarismalar/',
    ]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test('öne çıkan üç proje geniş ekranda yan yana, dar ekranda alt alta durur', async ({
    page,
  }) => {
    const cards = page.getByRole('region', { name: 'Öne çıkan projeler' }).locator('.card');
    const rows = async () =>
      new Set(
        await cards.evaluateAll((items) =>
          items.map((item) => Math.round(item.getBoundingClientRect().top)),
        ),
      ).size;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(cards).toHaveCount(3);
    expect(await rows()).toBe(1);
    await page.setViewportSize({ width: 820, height: 1100 });
    expect(await rows()).toBe(3);
  });

  test('özgeçmiş CV bölümlerini gösterir', async ({ page }) => {
    await page.goto('/hakkimda/');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Eğitim',
      'Deneyim',
      'Gönüllü çalışma',
      'Sertifikalar',
      'Yabancı dil',
      'Teknolojiler',
      'İletişim',
    ]);
    await expect(page.getByText('2 Ekim 2023 – 30 Mayıs 2027')).toBeVisible();
    await expect(page.getByText('6 Temmuz 2026 – 31 Ağustos 2026')).toBeVisible();
    await expect(
      page
        .getByRole('region', { name: 'Gönüllü çalışma' })
        .getByRole('link', { name: 'Görevli listesinde gör' }),
    ).toHaveAttribute('href', /^https:\/\/ubmk\.org\.tr\/kurullar\//);
  });

  test('üç sertifika sabittir, kalanı açılır ve belgelerin büyük hali vardır', async ({
    page,
    request,
  }) => {
    await page.goto('/hakkimda/');
    const certificates = page.getByRole('region', { name: 'Sertifikalar' });
    // Kapalıyken yalnızca CV'deki üç sertifika görünür.
    await expect(certificates.getByRole('listitem')).toContainText([
      'UBMK 2026',
      'Web Development Fundamentals',
      'React ile Web Programcılığı',
    ]);
    await certificates.getByText('Diğer 10 sertifika').press('Enter');
    await expect(certificates.getByRole('listitem')).toHaveCount(13);
    const documents = certificates.getByRole('link', { name: 'belgesini büyüt' });
    await expect(documents).toHaveCount(12);
    for (const document of await documents.all()) {
      const response = await request.get((await document.getAttribute('href')) ?? '');
      expect(response.headers()['content-type']).toBe('image/webp');
    }
    await expect(certificates.getByRole('link', { name: 'Sertifikayı gör' })).toHaveAttribute(
      'href',
      /^https:\/\/www\.credly\.com\/badges\//,
    );
  });

  test('CV yalnızca menüdedir, iner ve içinde telefon bağlantısı yoktur', async ({
    page,
    request,
  }) => {
    await page.goto('/hakkimda/');
    await expect(page.locator('a[href^="/cv/"]')).toHaveCount(1);
    const cv = page.getByRole('navigation').getByRole('link', { name: 'CV', exact: true });
    const response = await request.get((await cv.getAttribute('href')) ?? '');
    expect(response.status()).toBe(200);
    // PDF, adreslerdeki noktalama işaretlerini sekizlik kodla yazabilir (":" yerine "\072").
    const pdf = (await response.body())
      .toString('latin1')
      .replace(/\\([0-7]{3})/g, (_, code: string) => String.fromCharCode(parseInt(code, 8)));
    expect(pdf.startsWith('%PDF-')).toBe(true);
    // E-posta bağlantısının bulunması, aramanın bağlantı adreslerini okuyabildiğini gösterir.
    expect(pdf).toContain('mailto:');
    expect(pdf).not.toContain('tel:');
  });

  test('NFR-04: hiçbir sayfada telefon numarası yoktur', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const paths = [...sitemap.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map(
      (match) => match[1],
    );
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      const html = await (await request.get(path ?? '/')).text();
      expect(html, path).not.toMatch(
        /tel:|(?<!\d)\(?0?\s?\(?5\d{2}\)?[\s-]\d{3}[\s-]?\d{2}[\s-]?\d{2}(?!\d)/,
      );
    }
  });
});

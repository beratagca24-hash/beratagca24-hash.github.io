import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env['CI']);
// Önceden kurulu bir Chromium kullanmak için isteğe bağlı yol.
const executablePath = process.env['CHROMIUM_PATH'];
// Aynı kod iki içerikle sunulur: yayınlanacak olan ve tests/fixtures altındaki örnek.
export const realURL = 'http://localhost:4321';
export const sampleURL = 'http://localhost:4322';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  ...(isCI && { workers: 2 }),
  retries: 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: realURL, trace: 'retain-on-failure' },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(executablePath && { launchOptions: { executablePath } }),
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        // Linux'ta ekransız Firefox WebGL açamaz; CI'da sanal ekranda (xvfb) pencereli çalışır.
        headless: !isCI,
        launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } },
      },
    },
    { name: 'webkit', use: { ...devices['iPhone 15'] } },
  ],
  // --ignore-lock: Astro, aynı projede ikinci önizleme sunucusunu varsayılan olarak engeller.
  webServer: [
    {
      command: 'npm run preview -- --port 4321 --ignore-lock',
      url: realURL,
      reuseExistingServer: !isCI,
    },
    {
      command: 'npm run preview -- --port 4322 --ignore-lock',
      env: { CONTENT_DIR: 'tests/fixtures/content' },
      url: sampleURL,
      reuseExistingServer: !isCI,
    },
  ],
});

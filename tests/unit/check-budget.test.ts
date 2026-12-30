import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const FONT = '_astro/archivo-latin-wght-normal.hash.woff2';
let dist: string;

/** Rastgele veri sıkışmadığı için gzip sonrası boyutu da yaklaşık `bytes` kadardır. */
const incompressible = (bytes: number) => randomBytes(bytes).toString('base64');

const write = (file: string, content: string | Buffer) => writeFile(join(dist, file), content);

function checkBudget() {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    ['scripts/check-budget.mjs', dist],
    { encoding: 'utf8' },
  );
  return { status, stdout, stderr };
}

beforeEach(async () => {
  dist = await mkdtemp(join(tmpdir(), 'butce-'));
  await mkdir(join(dist, '_astro'));
  await write('index.html', '<!doctype html><title>Sayfa</title>');
  await write(FONT, randomBytes(1000));
});

afterEach(() => rm(dist, { recursive: true, force: true }));

describe('check-budget', () => {
  it('bütçe içindeki çıktıyı kabul eder', () => {
    const { status, stdout } = checkBudget();
    expect(stdout).toContain('OK   index.html');
    expect(status).toBe(0);
  });

  it('büyük sayfada düşer', async () => {
    await write('index.html', `<p>${incompressible(70_000)}</p>`);
    const { status, stdout } = checkBudget();
    expect(stdout).toContain('AŞTI index.html');
    expect(status).toBe(1);
  });

  it('statik içe aktarılan betikleri de sayar', async () => {
    await write('index.html', '<script type="module" src="/_astro/a.js"></script>');
    await write('_astro/a.js', 'import "./b.js";');
    await write('_astro/b.js', `export default "${incompressible(70_000)}";`);
    const { status, stdout } = checkBudget();
    expect(stdout).toContain('AŞTI index.html');
    expect(status).toBe(1);
  });

  it('sonradan yüklenen betiği sayfaya değil sahne paketine yazar', async () => {
    await write('index.html', '<script type="module" src="/_astro/a.js"></script>');
    await write('_astro/a.js', 'export const load = () => import("./scene.js");');
    await write('_astro/scene.js', `export default "${incompressible(100_000)}";`);
    const small = checkBudget();
    expect(small.stdout).toContain('OK   index.html');
    expect(small.stdout).toContain('OK   sahne paketi');
    expect(small.status).toBe(0);

    await write('_astro/scene.js', `export default "${incompressible(200_000)}";`);
    const large = checkBudget();
    expect(large.stdout).toContain('AŞTI sahne paketi');
    expect(large.status).toBe(1);
  });

  it('statik sahne görsellerinin en büyüğünü denetler', async () => {
    await write('_astro/poster-wide.a.avif', randomBytes(20_000));
    expect(checkBudget().stdout).toContain('OK   statik sahne görseli');
    await write('_astro/poster-wide.b.webp', randomBytes(81_000));
    const { status, stdout } = checkBudget();
    expect(stdout).toContain('AŞTI statik sahne görseli');
    expect(status).toBe(1);
  });

  it('büyük fontta düşer', async () => {
    await write(FONT, randomBytes(81_000));
    const { status, stdout } = checkBudget();
    expect(stdout).toContain('AŞTI fontlar');
    expect(status).toBe(1);
  });

  it('font bulunamazsa sessizce geçmez', async () => {
    await rm(join(dist, FONT));
    const { status, stderr } = checkBudget();
    expect(stderr).toContain('Font dosyası bulunamadı');
    expect(status).toBe(1);
  });
});

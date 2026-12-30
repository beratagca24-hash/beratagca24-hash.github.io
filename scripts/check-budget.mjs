// docs/test-strategy.md Bölüm 3 içindeki yükleme bütçelerini derleme çıktısı üzerinde denetler.
// Kullanım: node scripts/check-budget.mjs [klasör], varsayılan klasör dist
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = process.argv[2] ?? 'dist';
const KB = 1000;
const PAGE_BUDGET = 60 * KB;
const FONT_BUDGET = 80 * KB;
const SCENE_BUDGET = 190 * KB;
const POSTER_BUDGET = 80 * KB;

const files = await readdir(DIST, { recursive: true });
const pages = files.filter((file) => file.endsWith('.html'));
if (pages.length === 0) throw new Error(`${DIST} içinde sayfa yok, önce "npm run build" çalıştır.`);

const gzipSize = async (file) => gzipSync(await readFile(file)).length;

/** Sayfanın ilk yüklemede istediği yerel CSS ve JS dosyaları, statik içe aktarmalar dahil. */
async function initialAssets(html) {
  const queue = [
    ...html.matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)="(\/[^"]+\.(?:css|js))"/g),
  ].map((match) => match[1]);
  const seen = new Set();
  while (queue.length > 0) {
    const asset = queue.pop();
    if (seen.has(asset)) continue;
    seen.add(asset);
    if (!asset.endsWith('.js')) continue;
    const code = await readFile(join(DIST, asset), 'utf8');
    for (const [, path] of code.matchAll(/(?:from|import)\s*["']([^"']+\.js)["']/g)) {
      queue.push(new URL(path, `https://site.invalid${asset}`).pathname);
    }
  }
  return [...seen];
}

let failed = false;
function report(name, size, budget) {
  const ok = size <= budget;
  failed ||= !ok;
  console.log(`${ok ? 'OK  ' : 'AŞTI'} ${name}: ${(size / KB).toFixed(1)} / ${budget / KB} kB`);
}

const initial = new Set();
for (const page of pages) {
  const path = join(DIST, page);
  let size = await gzipSize(path);
  for (const asset of await initialAssets(await readFile(path, 'utf8'))) {
    initial.add(asset);
    size += await gzipSize(join(DIST, asset));
  }
  report(page, size, PAGE_BUDGET);
}

// Türkçe metin yalnızca latin ve latin-ext dosyalarını indirir (unicode-range).
let fonts = 0;
for (const file of files.filter((name) => /-latin(-ext)?-[^/]*\.woff2$/.test(name))) {
  fonts += (await readFile(join(DIST, file))).length;
}
if (fonts === 0) throw new Error('Font dosyası bulunamadı, bütçe denetimi güncellenmeli.');
report('fontlar', fonts, FONT_BUDGET);

// İlk yüklemeye girmeyen betikler yalnızca 3D sahne istenince iner.
let scene = 0;
for (const file of files.filter((name) => name.endsWith('.js'))) {
  if (!initial.has(`/${file.replaceAll('\\', '/')}`)) scene += await gzipSize(join(DIST, file));
}
if (scene > 0) report('sahne paketi', scene, SCENE_BUDGET);

// Tarayıcı bu dosyalardan yalnızca birini indirir; en büyüğü de bütçeye sığmalıdır.
const posters = files.filter((name) => /poster-[^/\\]*\.(avif|webp)$/.test(name));
if (posters.length > 0) {
  const sizes = await Promise.all(
    posters.map(async (name) => (await readFile(join(DIST, name))).length),
  );
  report('statik sahne görseli', Math.max(...sizes), POSTER_BUDGET);
}

if (failed) process.exitCode = 1;

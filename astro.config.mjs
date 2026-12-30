import { defineConfig } from 'astro/config';

/** 3D prototip sayfası: yerelde ve örnek içerikte açılır, yayınlanan çıktıda bulunmaz. */
const prototype = {
  name: 'prototip',
  hooks: {
    /** @param {import('astro').HookParameters<'astro:config:setup'>} context */
    'astro:config:setup'({ command, injectRoute }) {
      if (command !== 'dev' && !process.env['CONTENT_DIR']) return;
      injectRoute({
        pattern: '/prototip',
        entrypoint: new URL('./src/prototype/index.astro', import.meta.url),
      });
    },
  },
};

export default defineConfig({
  site: 'https://beratagca24-hash.github.io',
  trailingSlash: 'always',
  // Prism yalnızca sınıf yazar; Shiki'nin satır içi stilleri CSP'ye takılır.
  markdown: { syntaxHighlight: 'prism' },
  // Betik ve stil özetlerini Astro üretir. Site başka hiçbir kaynağa istek yapmaz (NFR-04).
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
    },
  },
  // CONTENT_DIR ile derlenen örnek içerik, yayınlanan çıktıya karışmaz (src/content.config.ts).
  integrations: [prototype],
  outDir: process.env['CONTENT_DIR'] ? './dist-sample' : './dist',
});

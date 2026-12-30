# ADR-0001: Statik site ve teknoloji yığını

- **Status:** Accepted (2026-12-29)
- **Date:** 2026-12-29

## Context

Site özgeçmiş, projeler, bir araştırma projesi ve yarışmaları gösterir. İçerik seyrek değişir ve tek kişi yönetir. GitHub Pages sunucu kodu çalıştırmaz.

## Decision

Bütün sayfalar derleme sırasında **Astro** ile üretilir. Backend, veritabanı ve form yoktur; iletişim bağlantılarla sağlanır. Stil, yerel CSS ve değişkenlerle yazılır.

| Bileşen | Sürüm | Not |
|---|---|---|
| Node.js | 24 (en az 22.23.4) | Alt sınırı Astro belirler |
| Astro | 7.5.4 | Statik HTML, içerik şemaları, görsel işleme |
| TypeScript | 6.0.x | 7.x kullanılmaz: `@astrojs/check` 0.9.12 `^5 \|\| ^6`, `typescript-eslint` 8.79.0 `<6.1.0` ister |
| three | 0.188.0 | Henüz kurulmadı; ADR-0003 |
| Archivo (Fontsource) | 6.0.1 | Siteyle birlikte sunulur |
| Vitest, Playwright, axe, Lighthouse CI | `package.json` | Yalnızca geliştirme |

Güncel sürüm kaynağı `package.json` ve `package-lock.json` dosyalarıdır. Yeni çalışma zamanı bağımlılığı ADR ister.

## Consequences

- İçerik sayfaları JavaScript'siz çalışır; işletme maliyeti ve saldırı yüzeyi düşüktür.
- İçerik değişikliği commit ister; yazılımcı bir site sahibi için kabul edilebilir.
- TypeScript 7'ye geçiş, iki araç desteklediğinde değerlendirilir.

**Reddedilen seçenekler**

- **Next.js:** React'i içerik sayfalarına taşır, sunucu özellikleri kullanılmaz.
- **Yalın Vite, düz HTML:** Detay sayfaları, içerik doğrulama ve görsel işleme elle yazılır.
- **Backend ve veritabanı, form servisi:** Barındırma, güvenlik ve bakım yükü getirir; ziyaretçi verisi toplanmasını gerektirir.
- **Tailwind, hazır bileşen kütüphanesi:** Küçük site için ek katman.

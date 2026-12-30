# ADR-0002: İçerik Markdown koleksiyonlarında

- **Status:** Accepted (2026-12-29)
- **Date:** 2026-12-29

## Context

Projeler ve yarışmalar zamanla artacak. Ekleme kod değişikliği istememeli, eksik veya kanıtsız bilgi yayına çıkmamalı. TÜBİTAK 2209-A projesi yazılım projelerinden farklı alanlar taşır.

## Decision

Astro içerik koleksiyonları ve Zod şemaları kullanılır. `draft` varsayılanı `true`'dur. Derece ve destek iddiası kanıt bağlantısı ister. Araştırma projesi ayrı koleksiyon değil, `type: arastirma` taşıyan bir projedir. Alanlar: `docs/architecture.md` Bölüm 4.

## Consequences

- Hatalı içerik derlemede yakalanır; yeni proje tek dosyadır.
- Araştırmaya özgü zorunluluklar şemada koşullu kural olarak yazılır ve birim testle korunur.
- İçerik yazan kişi YAML bilmelidir.

**Reddedilen seçenekler**

- **Araştırma için üçüncü koleksiyon:** Tek kayıt için ayrı liste, detay sayfası ve adres gerektirir.
- **Bileşene gömülü metin:** Her ekleme kod değişikliği olur.
- **Headless CMS:** Tek yazar için ek hesap ve bağımlılık.
- **GitHub API ile otomatik çekme:** Gizli projeleri, araştırmayı ve yarışmaları kapsamaz.

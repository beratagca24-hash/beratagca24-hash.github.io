# ADR-0004: GitHub Pages ve herkese açık depo

- **Status:** Accepted (Berat, 2026-12-30)
- **Date:** 2026-12-29

## Context

Depo adı kullanıcı sitesi biçimindedir. Ücretsiz planda Pages yalnızca herkese açık depoda çalışır.

## Decision

Site, herkese açık bu depodan GitHub Actions ile yayınlanır (`docs/deployment.md`). Depo, gizlilik kontrolünden sonra hazırlık dönemi geçmişi olmadan açıldı.

## Consequences

- Ücretsizdir ve kod da portföyün parçası olur.
- Taslaklar ve bu belgeler de herkese açıktır.
- Özel HTTP başlığı ayarlanamaz.

**Reddedilen seçenekler**

- **GitHub Pro ile gizli depo:** Ücretli; kod portföyde gösterilemez.
- **Netlify, Vercel, Cloudflare Pages:** Gizli depoyla çalışır, ancak ikinci bir hesap ve yayın yeri ekler. Özel başlık gerekirse öne geçer.

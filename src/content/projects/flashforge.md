---
draft: false
type: yazilim
title: FlashForge
summary: Flaş satışlarda stoktan fazla ürün satılmasını önleyen satış ve stok rezervasyon sistemi.
role: Tek geliştirici
status: tamamlandi
startedAt: '2026-12'
endedAt: '2026-12'
skills: [java, spring-boot, postgresql, react, typescript, tailwind, docker, github-actions]
cover:
  src: ./gorseller/flashforge-kampanya.png
  alt: 'FlashForge kampanya sayfası: geri sayım ve indirimli ürünler'
links:
  repo: https://github.com/beratagca24-hash/Flash-Forge
tone: mor
featured: true
order: 1
---

## Sorun

Flaş satışta sınırlı sayıdaki ürüne çok sayıda istek aynı anda ulaşır. Stoğu önce okuyup sonra güncelleyen bir sistem, elinde olmayan ürünü satabilir (overselling).

## Çözüm

Java ve Spring Boot ile yazılmış bir modüler monolit; müşteri ve yönetim arayüzleri React ve TypeScript iledir. Ürün, müşteri için süreli olarak ayrılır. Süre dolarsa stok kendiliğinden serbest kalır.

![FlashForge rezervasyon ekranı: ayrılan ürün ve onay için kalan süre](./gorseller/flashforge-rezervasyon.png)

## Mimari ve kararlar

- **Stoğun tek kaynağı PostgreSQL'dir.** Uygunluk kontrolü ve stok ayırma tek bir koşullu `UPDATE` ifadesindedir; veritabanı kısıtları ikinci savunma hattıdır.
- **Tekrarlanan istek ikinci rezervasyon üretmez.** Her istek bir idempotency anahtarı taşır.
- **Olaylar iş verisiyle aynı işlemde yazılır** (Transactional Outbox). Böylece mesaj kuyruğuna ayrı yazma riski yoktur.
- **Sonucu belirsiz ödemede stok bırakılmaz.** Önce mutabakat yapılır.

```sql
UPDATE inventory
   SET reserved_quantity = reserved_quantity + :quantity
 WHERE product_id = :productId
   AND on_hand_quantity - reserved_quantity >= :quantity
```

## Sonuç

500 adet stok ve 2.000 eşzamanlı istekle yapılan yük testinde tam 500 rezervasyon oluştu, fazla satış olmadı. Ölçüm tek bir dizüstü bilgisayarda yapıldı.

Doğruluk; gerçek PostgreSQL kullanan Testcontainers testleri, Playwright ve k6 ile denetlenir. Ödeme simüle edilir, gerçek para çekilmez.

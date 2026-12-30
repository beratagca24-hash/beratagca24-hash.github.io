---
draft: false
type: yazilim
title: PcKod POS
summary: Barkod okuyucu ve terazi uyumlu, internet olmadan da çalışan masaüstü satış ve envanter yönetim sistemi.
role: Tek geliştirici
status: tamamlandi
startedAt: '2026-03'
endedAt: '2026-12'
skills: [csharp, wpf, sqlite, mvvm]
cover:
  src: ./gorseller/pckod-kasa.png
  alt: 'Kasa ekranı: satış sepeti, genel toplam ve ödeme düğmeleri (deneme verisi)'
tone: mavi
featured: true
order: 2
---

## Sorun

Küçük bir perakende işletmesinde kasa, tartılı ürün, stok, gider ve veresiye takibi çoğu zaman ayrı araçlarla yapılır. İnternet kesildiğinde satış da durmamalıdır.

## Çözüm

.NET 8 ve WPF ile geliştirilmiş, çevrimdışı çalışan bir masaüstü uygulaması. Satış, stok, gider, toptan müşteri ve telefon siparişleri aynı yerdedir.

![Stok ekranı: ürünlerin kalan stoğu ve mal kabul alanı](./gorseller/pckod-stok.png)

## Mimari ve kararlar

- **Terazi barkodu kendiliğinden çözülür.** 13 haneli EAN-13 etiketinden ürün kodu ve ağırlık okunur, tutar hesaplanır.
- **Veri bilgisayarda, tek bir SQLite dosyasında durur.** Satış, stok ve borç kaydı aynı veritabanı işleminde yazılır.
- **MVVM ile ekran ve iş kuralları ayrıdır.** Böylece iş kuralları arayüz açılmadan test edilir.
- **Raporlar şifreyle korunur.** Şifrenin kendisi değil, PBKDF2-SHA256 özeti saklanır.

## Sonuç

Kasa satışı, cari hesap takibi, stok uyarıları ve gün sonu raporu tek uygulamada toplandı. İş kuralları 137 otomatik testle denetlenir.

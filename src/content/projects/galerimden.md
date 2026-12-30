---
draft: false
type: yazilim
title: Galerimden
summary: Çok şubeli araç galerileri için envanter ve randevu yönetimini bir araya getiren web projesi.
role: Tek geliştirici
status: tamamlandi
startedAt: '2026-05'
endedAt: '2026-06'
skills: [html, css, javascript, sql-server]
cover:
  src: ./gorseller/galerimden-karsilama.jpg
  alt: Projedeki kurgusal X Galeri'nin karşılama görseli
links:
  repo: https://github.com/beratagca24-hash/Galerimden
tone: gri
order: 4
---

## Sorun

Birden çok şubesi olan bir galeride araçların durumu ve randevular dağınık tutulursa aynı araca aynı saatte iki randevu verilebilir.

## Çözüm

Şubelerdeki araçları, durumlarını ve randevuları tek yerden gösteren, telefon ve bilgisayara uyumlu bir arayüz ile SQL Server veritabanı tasarımı. Yönetici paneli araç ekleme, fiyat güncelleme ve randevu onayını kapsar.

## Mimari ve kararlar

- **Randevu çakışması veritabanında engellenir.** Kontrol, kayıt işlemiyle birlikte saklı yordamda (stored procedure) yapılır.
- **Durum değişiklikleri tetikleyicilerle yürür** ve işlem kaydı tutulur.
- **Arayüz tek başına denenebilir.** Veriyi tarayıcının LocalStorage alanından okur; veritabanı katmanı ayrı SQL betikleridir.

## Sonuç

Çok şubeli envanter, randevu ve yönetici ekranları tamamlandı. Firma adı, şubeler ve diğer ticari bilgiler kurgudur.

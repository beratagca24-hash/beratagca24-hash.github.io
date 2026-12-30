---
draft: false
type: yazilim
title: Marin
summary: Müşterilerin QR kodla masaya katılıp sipariş verdiği ve hesabı kalem bazında böldüğü restoran platformu.
role: İki kişilik ekipte geliştirici
status: tamamlandi
startedAt: '2026-12'
endedAt: '2026-12'
skills: [java, spring-boot, postgresql, react, typescript, websocket, docker]
cover:
  src: ./gorseller/marin-kasa.png
  alt: 'Kasa ekranı: masanın siparişleri, kalan tutar ve tahsilat (deneme verisi)'
tone: kiremit
featured: true
order: 3
---

## Sorun

Restoranda sipariş ve ödeme garsona bağlıdır. Hesabı bölmek zaman alır, aynı kalem iki kez tahsil edilebilir.

## Çözüm

Birden çok restoranın aynı kurulumu paylaştığı (multi-tenant) bir web platformu. Müşteri QR kodla masaya katılır, kendi sepetinden sipariş verir ve ödeyeceği kalemleri seçer. Garson, mutfak ve kasa ekranları anlık güncellenir.

![Hesap ekranı: müşteri ödeyeceği kalemleri seçer](./gorseller/marin-hesap-bolme.png)

## Mimari ve kararlar

- **Aynı kalem iki kez tahsil edilemez.** Ödeme sırasında masa oturumu kilitlenir ve kalem koşullu olarak güncellenir.
- **WebSocket yalnızca "değişti" haberini taşır.** Ekran güncel durumu REST ile yeniden okur, kaçan mesaj yanlış bilgi bırakmaz.
- **Ödeme sonucu imzalı bildirimle işlenir.** Tekrarlanan bildirim ikinci tahsilat oluşturmaz.
- **Restoranlar birbirinin verisine erişemez.** Bu kural testlerle denetlenir.

## Sonuç

Menüden tahsilata kadar bütün akış Docker ile yerelde çalışır. SMS ve ödeme simüle edilir, gerçek para çekilmez.

# TODO — Berat Ağca Kişisel Site ve Portföy

`[ ]` bekliyor, `[x]` bitti. Bir faz, çıkış ölçütü sağlanmadan kapanmaz. Gereksinimler: `docs/requirements.md`.

| Faz | İçerik | Bağımlılık |
|---|---|---|
| 0 | Planlama | — |
| 1 | İskelet ve CI | — |
| 2 | Sayfalar ve içerik yapısı | Faz 1 |
| 3 | 3D prototip | Faz 1 |
| 4 | 3D entegrasyon | Faz 2, 3 |
| 5 | Gerçek içerik | Faz 2, Berat'ın bilgileri |
| 6 | Yayın | Faz 5; 3D hazır değilse onsuz yapılabilir |

## Faz 0 — Planlama

- [x] T-001 Depoyu ve 3D rehberi incele
- [x] T-002 Belgeleri yaz ve sadeleştir
- [ ] T-003 Belgeleri onayla (Berat)
- [ ] T-004 Yayın yolunu seç, ADR-0004 (Berat)

## Faz 1 — İskelet ve CI

- [x] T-101 Astro ve TypeScript kurulumu
- [x] T-102 ESLint, Prettier, `astro check`; `three` kısıtı testle korunur
- [x] T-103 Vitest ve Playwright
- [x] T-104 Paralel CI, boyut ve Lighthouse bütçeleri; bütçe aşımı testle korunur
- [x] T-105 Tasarım değerleri, temel stil, Türkçe karakterli font
- [x] T-106 Sayfa düzeni, üst menü, alt bilgi
- [x] T-107 `README.md`

## Faz 2 — Sayfalar ve içerik yapısı

- [x] T-201 İçerik şemaları ve `lib/content.ts`: geçersiz içerik derlemeyi kırar, kanıtsız destek ve derece reddedilir
- [x] T-202 Proje listesi ve detayı (yazılım ve araştırma)
- [x] T-203 Yarışma listesi ve detayı: içerik yoksa bölüm ve menü üretilmez
- [x] T-204 Hakkımda / özgeçmiş sayfası: tanıtım, eğitim, teknolojiler, iletişim (deneyim ve CV: T-207)
- [x] T-205 Ana sayfa (3D'siz hali), `docs/ui-guidelines.md` Bölüm 4 ile uyumlu

**Çıkış:** Sayfalar taslak içerikle GitHub Actions'ta test edilir; taslak hiçbir yayın çıktısına girmez.

## Faz 3 — 3D prototip

- [x] T-401 `timeline.ts` ve birim testleri
- [x] T-402 Motor: ihtiyaç oldukça çizim, `dispose`; 18 kez bağla-çöz sonrası GPU kaynağı artmaz
- [x] T-403 Nesne parçaları: ölçüler belgeyle aynı, parçalar kesişmez
- [x] T-404 Malzeme ve ışık (Berat onaylar)
- [x] T-405 Kamera durakları ve ayrılma: dikey ve yatay ekranda kadraj doğru
- [ ] T-406 Orta seviye telefonda ölçüm (Berat, README "3D prototip")

**Çıkış:** Prototip gerçek telefonda bütçeyi tutar. Ölçüm beklenirken Faz 4'e Berat'ın kararıyla geçildi (2026-12-29); yayından önce yapılmalıdır.

## Faz 4 — 3D entegrasyon

- [x] T-501 `scene-loader` ve durum makinesi: E-04 – E-07 geçer
- [x] T-502 Kalite kademeleri
- [x] T-503 Parça etiketleri gerçek bağlantıdır, telefonda çakışmaz
- [x] T-504 3D açma/kapama düğmesi
- [x] T-505 Statik görsel son sahneden üretilir; sahne paketi bütçeye eklenir

**Çıkış:** 3D engellendiğinde veya çöktüğünde içerik testleri aynen geçer.

## Faz 5 — Gerçek içerik

- [ ] T-206 CV, TÜBİTAK 2209-A, proje, yarışma ve iletişim bilgilerini topla (I-01 – I-07)
- [x] T-208 CV'deki profil, deneyim, yetenekler ve dört proje (FlashForge, PcKod POS, Marin, Galerimden) girildi; telefonsuz ve referanssız CV PDF'i eklendi
- [x] T-209 Tasarımı zenginleştir: üçlü ızgara, hep açık 3D, sayfa sonu, logolu etiketler (D-12, D-13)
- [x] T-210 Arayüzü verilen tasarımlara göre yeniden düzenle (D-14)
- [x] T-211 Her sayfada 3D, logolu iletişim bağlantıları, yeni kısa tanıtım (D-15)
- [x] T-212 Üç sertifika sabit, kalanı açılır bölümde (D-17)
- [ ] T-207 İçeriği gir, taslakları aç; CV, deneyim, e-posta ve LinkedIn'i Hakkımda ve ana sayfaya ekle; Berat her sayfayı onaylar

**Çıkış:** Yer tutucu veya doğrulanmamış metin yok.

## Faz 6 — Yayın

- [x] T-301 SEO, Open Graph, JSON-LD, site haritası
- [ ] T-302 Elle klavye ve ekran okuyucu kontrolü
- [x] T-303 CSP `meta` etiketi
- [x] T-304 Gizlilik kontrolü
- [x] T-305 Depo ve Pages ayarı
- [x] T-306 Yayın ve yayın sonrası kontrol
- [ ] T-307 Üç kişiyle deneme: "CV'yi bul", "TÜBİTAK projesini anlat"

## Sonraki adaylar

- [ ] İngilizce sürüm
- [ ] Özel alan adı
- [ ] Blog

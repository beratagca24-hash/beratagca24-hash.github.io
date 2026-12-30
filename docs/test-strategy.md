# Test Stratejisi – Berat Ağca Kişisel Site ve Portföy

**Durum:** Yürürlükte (2026-12-29)

Hatanın pahalı olduğu yer test edilir: içerik doğruluğu, geri dönüş yolları ve kaydırma matematiği otomatik; görsel kalite ve akıcılık gerçek cihazda elle.

## 1. Nerede çalışır

Testler GitHub Actions'ta çalışır (D-05). Actions kullanılamadığında aynı komutlar geliştirici bilgisayarında çalıştırılabilir (D-11). Her PR'da ve `main`'e birleşince aşağıdaki işler **aynı anda** başlar; biri düşerse diğerleri sonucunu yine verir.

| İş | Çalıştırır |
|---|---|
| `static` | Biçim (Prettier), lint (ESLint), tip (`astro check`) |
| `unit` | Vitest birim testleri |
| `budget` | Derleme, boyut bütçesi, Lighthouse; kanıtsız içeriğin derlemeyi durdurduğu |
| `e2e (chromium)`, `e2e (firefox)`, `e2e (webkit)` | Playwright ve axe; her tarayıcı iki ayrı makinede, her makinede 2 paralel worker |

Uçtan uca testler aynı kodu iki içerikle dener: yayınlanacak içerik (`dist/`) ve bütün durumları kapsayan örnek içerik (`dist-sample/`). Örnek içerik yalnızca `tests/fixtures` altındadır.

Uçtan uca iş düşerse Playwright raporu 7 gün saklanır. Testler yeniden denenmez (`retries: 0`); kararsız test düzeltilir. Chromium ve WebKit işleri, sayfaların ve kamera duraklarının 360 ve 1440 px görüntülerini 7 gün saklar; görünüm bunlardan gözle incelenir.

## 2. Senaryolar

| No | Senaryo | Beklenen | Durum |
|---|---|---|---|
| E-01 | Ana sayfadan CV ve iletişime git | En fazla 2 tıklama | Var |
| E-02 | Proje listesinden detaya git, geri dön | Doğru sayfa ve başlık | Var |
| E-03 | JavaScript kapalı | Bütün içerik ve bağlantılar görünür | Var |
| E-04 | Azaltılmış hareket açık | Sahne paketi hiç istenmez | Var |
| E-05 | Sahne isteği engellenir | `fallback`, yakalanmamış hata yok | Var |
| E-06 | Bağlam kaybı (`WEBGL_lose_context`) | Geri gelirse `running`, gelmezse `fallback` | Var |
| E-07 | 3D tercihi | Düğme kaldırıldığı için geçersiz (D-12) | Kaldırıldı |
| E-08 | Yalnızca klavye | Bütün bağlantılara sayfa sırasıyla ulaşılır | Var |
| E-09 | 320 px genişlik | Yatay taşma yok | Var |
| E-10 | Bilinmeyen adres | Özel 404 sayfası | Var |
| E-11 | Bütün iç bağlantılar | Kırık bağlantı yok | Var |
| E-12 | Bütün sayfalar 3D açıkken gezilir | CSP ihlali ve dış istek yok | Var |
| E-13 | Site haritası | Yayındaki bütün sayfalar ve yalnızca onlar | Var |

Birim testlerinde öncelik:

- **Var:** başlık ve canonical üretimi, `three` içe aktarma yasağı, bütçe betiğinin aşımda düşmesi
- **Var:** içerik şeması ve kuralları: taslaklar elenir, sıralama kararlıdır, kanıtsız derece ve destek reddedilir
- **Var:** `timeline`: ilk durak öncesi, son durak sonrası, tam durak üstü, sıfır yükseklikli bölüm; ayrılma 0 ve 1 uçları
- **Var:** `quality`: birkaç yavaş karede kademe düşmez, kademe salınmaz
- **Var:** 3D nesne: ölçüler belgeyle aynı, ayrılırken parçalar kesişmez

Sahnenin tarayıcı testleri `/prototip/` sayfasındadır: boşta kare çizilmez, 18 kez açılıp kapanınca GPU kaynağı birikmez, yüklenirken iptal edilir, bağlam kaybından döner. Ana sayfadaki durum makinesi ve etiketler `home-scene.spec.ts` dosyasındadır.

CI'da yazılımsal çizim yavaştır: orada sahne durumu ve hata test edilir, **kare hızı ölçülmez**. Akıcılık orta seviye bir Android, bir iPhone (Safari) ve tümleşik grafikli bir dizüstünde elle ölçülür.

## 3. Bütçeler

| Ölçüt | Bütçe | Denetim |
|---|---|---|
| HTML + CSS + ilk JavaScript (gzip, her sayfa) | ≤ 60 kB | `scripts/check-budget.mjs` |
| Font dosyaları (toplam) | ≤ 80 kB | `scripts/check-budget.mjs` |
| LCP / CLS / Total Blocking Time | ≤ 2,5 sn / ≤ 0,1 / ≤ 200 ms | `lighthouserc.json` |
| Lighthouse mobil | Performans ≥ 90, diğerleri ≥ 95 | `lighthouserc.json` |
| Sahne paketi (gzip, tembel) | ≤ 190 kB | `scripts/check-budget.mjs` |
| Statik sahne görseli | ≤ 80 kB | `scripts/check-budget.mjs` |
| Kare süresi | Masaüstü ≤ 16,7 ms, telefon ≤ 25 ms | Elle |
| Çizim çağrısı / üçgen | Masaüstü ≤ 60 / 150 bin, telefon ≤ 40 / 80 bin | `scene.spec.ts` |
| Boşta çizilen kare | 0 | `scene.spec.ts` |

INP laboratuvarda ölçülemediği için Total Blocking Time izlenir.

Ölçüm (2026-12-29): sahne paketi 151,5 kB; nesne 14.480 üçgen, tek geçişte 18 çizim çağrısı.

## 4. "Bitti" tanımı

- [ ] Görevin kabul ölçütü karşılandı ve testi var
- [ ] CI'daki bütün işler yeşil
- [ ] Yarım iş yok: boş fonksiyon, sahte sonuç veya gerekçesiz atlanan test (D-06)
- [ ] Klavyeyle ve 320 px genişlikte kullanılıyor
- [ ] 3D değiştiyse gerçek telefonda denendi
- [ ] Etkilenen belge aynı PR'da güncellendi

## 5. Bilinen sınırlar

- Playwright WebKit, gerçek iOS Safari'nin yerine geçmez; Safari elle denenir.
- E-08 mobil WebKit projesinde atlanır, çünkü fiziksel klavye senaryosudur.
- Piksel karşılaştırması yapılmaz; sürücü farkları testi güvenilmez kılar.

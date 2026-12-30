# Requirements – Berat Ağca Kişisel Site ve Portföy

**Status:** Taslak, G1 onayı bekliyor (2026-12-29)

## 1. Goal

Berat Ağca'nın özgeçmişini, projelerini, TÜBİTAK 2209-A araştırma projesini ve yarışmalarını tek yerde gösteren kişisel site. Ziyaretçi kim olduğunu ilk ekranda anlar, çalışmaları kısa ve kanıtlı biçimde inceler, CV'ye ve iletişime en fazla iki tıklamayla ulaşır.

| Kitle | Ne arar | Site ne sunar |
|---|---|---|
| İşe alım uzmanı | Kim, ne biliyor, nasıl ulaşırım | İlk ekranda rol; CV ve iletişim |
| Teknik değerlendirici | Gerçekten ne yaptı | Sorun, karar ve sonuç içeren proje sayfaları |
| Akademisyen, jüri | Araştırma ve yarışma deneyimi | TÜBİTAK 2209-A sayfası; rol, sonuç ve kanıt |

Öncelik sırası da budur. Çatışma olursa işe alım uzmanının işi kazanır.

## 2. Scope

**In scope:**

- Ana sayfa, özgeçmiş (hakkımda) sayfası, indirilebilir CV
- Proje listesi ve detayları; TÜBİTAK 2209-A araştırma projesi
- Yarışma listesi ve detayları
- Ana sayfada kodla üretilen tek 3D nesne (isteğe bağlı katman)
- Mobil uyum, erişilebilirlik, SEO, otomatik yayınlama

**Out of scope:**

- Backend, veritabanı, yönetim paneli, üyelik, iletişim formu
- Ziyaretçi analitiği ve üçüncü taraf betikler
- Ses, blueprint modu, telefon eğimi
- İngilizce sürüm ve blog (sonraki adaylar)

## 3. Functional Requirements

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-01 | Ana sayfa | Must | İlk ekranda ad, rol ve "Projeleri incele" görünür. Öne çıkan en fazla 3 proje, yarışmalar ve iletişim aynı sayfadadır. |
| FR-02 | Özgeçmiş | Must | `/hakkimda/` sayfasında kısa tanıtım, eğitim, varsa deneyim ve gruplanmış teknolojiler bulunur. Telefon ve açık adres içermeyen CV PDF'i iner. |
| FR-03 | Projeler | Must | Liste ve her proje için detay sayfası vardır: sorun, çözüm, mimari ve kararlar, sonuç, öğrendiklerim. |
| FR-04 | TÜBİTAK 2209-A projesi | Must | Projeler içinde "Araştırma" etiketiyle ayrışır. Detayda program, araştırma sorusu, yöntem, rol, tarih, güncel durum ve varsa çıktı bulunur. |
| FR-05 | Yarışmalar | Should | Yeniden eskiye liste ve detay: düzenleyen, tarih, rol, sonuç, kanıt. |
| FR-06 | İletişim | Must | E-posta, GitHub ve LinkedIn bağlantıları ana sayfadan en fazla 2 tıklamadadır. |
| FR-07 | Hata sayfası | Must | Bilinmeyen adres 404 döner ve ana sayfa ile projelere bağlantı verir. |
| FR-08 | İçerik ekleme | Must | Yeni proje veya yarışma, kod değişmeden tek Markdown dosyası ve görselleriyle eklenir. Geçersiz içerik derlemeyi durdurur. |
| FR-09 | SEO ve paylaşım | Must | Her sayfada özgün başlık, açıklama, canonical ve Open Graph; ana sayfada `Person`, projelerde `CreativeWork` JSON-LD; site haritası. |
| FR-10 | 3D nesne | Should | Kaydırdıkça katmanlarına ayrılır, etiketleri ilgili bölüme gider. Boşta kare çizmez. |
| FR-11 | 3D'siz kullanım | Must | JavaScript, WebGL veya hareket kapalıyken ya da sahne çökerse statik görsel kalır ve bütün içerik kullanılabilir. 3D, uygun her cihazda kendiliğinden açılır (D-12). |

## 4. Content Rules

| ID | Rule | Applies to |
|---|---|---|
| BR-01 | Hiçbir bilgi veya bağlantı yalnızca 3D sahnede bulunmaz. | FR-10, FR-11 |
| BR-02 | Uydurma içerik yazılmaz. Sayı, derece, müşteri ve tarih yalnızca Berat'ın verdiği haliyle girer ve yayından önce onaylanır. | Tümü |
| BR-03 | İçerik varsayılan olarak taslaktır, taslak yayına çıkmaz. | FR-03 – FR-05 |
| BR-04 | Derece veya destek iddiası kanıt bağlantısı ister. TÜBİTAK başvurusu, kabul edilmeden "desteklendi" diye yazılmaz. | FR-04, FR-05 |
| BR-05 | Danışman, ekip arkadaşı ve müşteri adları izin alınmadan yazılmaz. Ekran görüntülerinde gerçek kişi, fiyat ve müşteri verisi maskelenir. | FR-03 – FR-05 |
| BR-06 | Yayınlanmamış araştırma bulgusu, danışman onayı olmadan paylaşılmaz. | FR-04 |
| BR-07 | İçeriği olmayan bölüm ve menü öğesi üretilmez. | FR-01, FR-05 |
| BR-08 | Yayındaki sayfa taslak projeye bağlantı vermez. Yayınlanan adres (slug) değişmez. | FR-03 – FR-05 |

## 5. Non-Functional Requirements

| ID | Category | Requirement | Measure |
|---|---|---|---|
| NFR-01 | Performans | Yükleme ve çizim bütçeleri aşılmaz. | `docs/test-strategy.md` Bölüm 3 |
| NFR-02 | Erişilebilirlik | WCAG 2.2 AA. | axe 0 ihlal, elle klavye ve ekran okuyucu kontrolü |
| NFR-03 | Platform | 320 px'ten itibaren taşma olmaz; güncel Chrome, Firefox ve Safari. | Üç tarayıcıda uçtan uca test |
| NFR-04 | Gizlilik ve güvenlik | Depoya anahtar, telefon, açık adres ve müşteri verisi girmez. Üçüncü taraf istek yapılmaz. CSP `meta` etiketiyle verilir. | Yayın öncesi kontrol listesi |
| NFR-05 | Dil | Arayüz ve içerik Türkçedir; adresler köktedir. İngilizce eklenirse `/en/` altında yer alır. | Elle kontrol |
| NFR-06 | Test ve CI | Kontroller her PR'da GitHub Actions'ta, birbirine paralel işlerde çalışır. | CI yeşil |
| NFR-07 | Bakım | Tek kişi sürdürür. Yeni çalışma zamanı bağımlılığı ADR ister. | İnceleme |

## 6. Decision Log

| ID | Date | Type | Related | Decision and reason |
|---|---|---|---|---|
| D-01 | 2026-12-29 | Decision | FR-10 | 3D nesne katmanlı işlem modülüdür (Berat seçti). Ayrıntı: ADR-0003. |
| D-02 | 2026-12-29 | Decision | NFR-05 | Önce yalnızca Türkçe. İki dil içerik yükünü ikiye katlar; yurt dışı başvurusu planlanırsa öne alınır. |
| D-03 | 2026-12-29 | Change | FR-04 | TÜBİTAK 2209-A projesi kapsama girdi (Berat). Ayrı koleksiyon yerine projelerin bir türüdür, böylece liste ve detay sayfası ortak kalır. |
| D-04 | 2026-12-29 | Change | Bölüm 7 | CV ve kişisel içerik proje bitiminde verilecek (Berat). Sayfalar ve 3D bunu beklemez; yayın bekler. |
| D-05 | 2026-12-29 | Decision | NFR-06 | Testler yalnızca GitHub Actions'ta, aynı anda birden fazla iş olarak çalışır; geliştirici bilgisayarında çalıştırılmaz (Berat). |
| D-06 | 2026-12-29 | Decision | NFR-07 | Yarım iş birleştirilmez: boş fonksiyon, sahte sonuç, gerekçesiz atlanan test veya "sonra düzeltilecek" kod kabul edilmez (Berat). |
| D-07 | 2026-12-29 | Decision | NFR-04 | Commit'ler imzalanır (GitHub "Verified") ve GitHub'ın `noreply` adresiyle atılır. Araç atfı eklenmez (Berat). |
| D-08 | 2026-12-29 | Change | Belgeler | Belgeler sadeleştirildi (Berat): 33 dosya yerine beş belge, dört ADR ve `todo.md`. Önceki hali `17e662e` commit'indedir. |
| D-09 | 2026-12-29 | Assumption | BR-02, BR-03 | Seller System ve KariyerCraft, tarih, rol ve görselleri onaylanana kadar taslaktır ve sitede görünmez. |
| D-10 | 2026-12-30 | Change | FR-02, FR-03 | Berat'ın CV'si içerik kaynağıdır. Telefon, semt ve referanslar siteye girmez (NFR-04). Kapak görseli isteğe bağlı oldu; müşteri adı taşıyan PcKod ekranları izin gelene kadar kullanılmaz (BR-05). |
| D-11 | 2026-12-30 | Change | D-05, NFR-06 | GitHub Actions kullanılamadığında (kota dolu) testler geliştirici bilgisayarında, CI ile aynı komutlarla çalıştırılabilir (Berat). O durumda birleştirme koşulu, aynı kontrollerin yerelde geçmesidir. |
| D-12 | 2026-12-30 | Change | FR-11 | 3D her zaman açıktır, açma/kapama düğmesi kaldırıldı (Berat). Yalnızca hareketi azaltan, veri tasarrufu yapan veya ekran kartı olmayan cihazda statik görsel kalır. |
| D-13 | 2026-12-30 | Change | FR-01 | Tasarım zenginleştirildi (Berat): üçlü proje ızgarası, ana sayfada deneyim ve teknolojiler, hızlı bağlantılı sayfa sonu, logolu teknoloji etiketleri. Logolar Devicon'dandır (MIT) ve siteyle birlikte sunulur. QR projesinin adı Marin'dir. |
| D-14 | 2026-12-30 | Change | FR-01 | Arayüz, Berat'ın verdiği dört tasarım incelemesine göre yeniden düzenlendi. 3D nesne ve kamera durakları değişmedi. Kurallar: `ui-guidelines.md` Bölüm 1-4. |
| D-15 | 2026-12-30 | Change | FR-01, FR-11 | 3D nesne her sayfadadır (Berat); ana sayfa dışında kendi kutusunda durur ve kaydırdıkça ayrılır. CV bağlantısı yalnızca menüdedir. İletişim bağlantıları Gmail, LinkedIn ve GitHub logoludur, e-posta adresi yazı olarak gösterilmez. Gmail ve LinkedIn logoları gilbarbara/logos'tandır (CC0). |
| D-16 | 2026-12-30 | Change | FR-02, FR-03 | Sertifikalar belge görselleriyle gösterilir; görseller Berat'ın dosyalarındandır. PcKod POS ekranları kullanılabilir (Berat); işletme adı kırpılır ve yazılmaz. |
| D-17 | 2026-12-30 | Change | FR-02 | CV'deki üç sertifika sabittir, kalanı açılır bölümdedir (Berat). |
| D-18 | 2026-12-30 | Decision | FR-01 | Site, herkese açık depodan GitHub Pages ile yayınlanır (Berat, ADR-0004). TÜBİTAK projesinin paylaşım izni ve Marin ekran görüntülerinin onayı vardır (Berat). |

## 7. Open Questions

Cevaplar proje bitiminde alınır (D-04) ve yayını engeller. Depo herkese açılabileceği için **telefon, adres ve kimlik bilgisi bu dosyaya yazılmaz**.

| ID | Beklenen bilgi | Durum |
|---|---|---|
| I-01 | **CV:** telefonsuz ve referanssız, paylaşılabilir PDF | Tamamlandı (2026-12-30). Konum yalnızca şehirdir, referanslar istenince paylaşılır |
| I-02 | **TÜBİTAK 2209-A:** proje adı, araştırma sorusu, yöntem, rolün, ekip, tarih, kanıt bağlantısı, danışman ve paylaşım izni | Civarda, başvuru formundan taslak yazıldı (2026-12-30); form depoya girmez. Kanıt bağlantısı, güncel aşama, gerçek başlangıç tarihi bekliyor; paylaşım izni var |
| I-03 | **Seller System:** sorun, rolün, tarih, kullanım durumu, 2-4 ekran görüntüsü, en zor teknik karar, müşteri adı ve kod izni | Bekliyor. Eldeki: .NET MAUI ve SQLite, barkodlu, offline-first POS |
| I-04 | **KariyerCraft (Aura):** resmi ad, aynı bilgiler, varsa demo | Bekliyor. Eldeki: HTML5 Canvas, bilişsel görevli kariyer simülasyonu |
| I-05 | **Diğer projeler:** FlashForge, PcKod POS, Marin ve Galerimden | CV ve depolardan yazıldı (2026-12-30). Metin, tarih ve durum onayı bekliyor |
| I-06 | **Yarışmalar:** ad, düzenleyen, tarih, ekip, rol, sonuç, kanıt | Bekliyor |
| I-07 | **İletişim ve tanıtım:** görünecek e-posta, LinkedIn, tanıtım | CV'den girildi (2026-12-30), onay bekliyor |
| I-08 | **Yayın yolu:** depo herkese açılsın mı (ADR-0004) | Bekliyor |

# UI Guidelines – Berat Ağca Kişisel Site ve Portföy

**Durum:** Taslak, G2 onayı bekliyor (2026-12-29). Arayüz işi için bağlayıcı kaynaktır.

## 1. Tasarım Özeti

| Konu | Karar |
|---|---|
| Fikir | Karanlık bir sergi salonu: ışık yalnızca sergilenen işe düşer. |
| Kolay olması gerekenler | Kim olduğunu anlamak, bir projeyi incelemek, CV'yi indirmek. |
| Ton | Sade Türkçe, birinci tekil şahıs, kısa cümle. Kanıtsız sıfat yerine yapılan iş yazılır. |
| Kaynak | Berat'ın verdiği dört tasarım incelemesi: üç koyu medya arayüzü (yüzey kademesi, hap düğme, görsel kart, logo dairesi) ve bir açık mağaza (renkli zeminde yüzen görsel, geniş boşluk). Logo, ad ve yazı tipi alınmadı (D-14). |
| Tema | Yalnızca koyu; stüdyo ışığı koyu zemine göre kurulur. |
| Görünümler | 320, 768 ve 1440 px |

İlkeler:

1. **Tek yıldız.** Ekranda aynı anda bir odak noktası olur. Kart ızgarasının arkasında nesne loştur.
2. **Rengi içerik verir.** Arayüz siyah, gri ve beyazdır. Turuncu yalnızca eylem ve odaktadır; diğer renkler ekran görüntülerinden, logolardan ve projenin renginden (`tone`) gelir.
3. **Metin nesnenin üstüne binmez.**
4. **Kanıt süsten önce gelir.** Kartta ekran görüntüsü, rol ve sonuç bulunur; yetenek çubuğu bulunmaz.
5. **Derinlik çizgiyle değil yüzeyle anlatılır.** Üç yüzey vardır: zemin, kutu (`surface`), kutunun içindeki öğe (`surface-2`, üzerine gelince `surface-3`). Kutuda kenarlık ve parıltı yoktur; gölge yalnızca kartta ve görseldedir.
6. **Biçim anlam taşır.** Tıklanan öğe ve etiket hap, içerik kutusu 20 px köşeli, teknoloji logosu dairedir.

## 2. Tokenlar

Değerlerin tek kaynağı `src/styles/tokens.css` dosyasıdır. Renklerin kullanım amacı ve hesaplanan kontrastı (WCAG 2.x):

| Token | Kullanım | `bg` | `surface` | `surface-2` | `surface-3` |
|---|---|---|---|---|---|
| `--color-text` | Ana metin | 17,49 | 16,05 | 13,99 | 11,62 |
| `--color-text-muted` | İkincil metin | 9,69 | 8,89 | 7,75 | 6,44 |
| `--color-accent` | Bağlantı, birincil düğme, odak halkası | 7,70 | 7,07 | 6,16 | 5,12 |
| `--color-border` | Etiket çizgisi, madde imi; metinde kullanılmaz | 5,01 | 4,60 | 4,01 | 3,33 |

- Metin kontrastı en az 4,5:1, kenarlık ve odak halkası en az 3:1. Dokunma hedefi en az 44×44 px.
- Yazı tipi Archivo (değişken), siteyle birlikte sunulur. Türkçe için `latin-ext` alt kümesi zorunludur.
- Yazı ölçüsü iki uçludur: sayfa adı çok büyük ve kalın (`--text-h1`; ana sayfada ad daha da büyük), bölüm başlığı küçük ve kalın (`--text-h2`).
- Kırılımlar: `40rem` (iki sütun), `64rem` (masaüstü yerleşimi).

## 3. Bileşenler

| Bileşen | İçerik | Durumlar |
|---|---|---|
| `SiteHeader` | Ad, Projeler, Yarışmalar, Hakkımda, CV | Dar ekranda satıra kırılır |
| `Card` (proje) | Proje renginde afiş (ekran görüntüsü; yoksa projenin adı), ad, özet, rol, teknoloji logoları; araştırmada program etiketi | Normal, üzerine gelme, odak |
| `Card` (yarışma) | Sonuç, ad, özet, düzenleyen, tarih, rol | Normal, üzerine gelme, odak |
| `FactList` | Rol, tarih, durum, ekip | |
| `Button` | Birincil (turuncu), ikincil (gri; başında logo olabilir) | Normal, üzerine gelme, odak, basılı |
| `Tag` | Teknoloji adı ve varsa logosu | |
| `Certificates` | Belge görseli (büyüğüne bağlantı), ad, kurum, tarih, varsa doğrulama bağlantısı. Sabitlenenler hep görünür, kalanı açılır bölümdedir | Kapalı, açık, üzerine gelme, odak |
| `Timeline` | Kurum logosu solda; iş, kurum, dönem ve maddeler sağda; dar ekranda alt alta | |
| `SiteFooter` | Ad, tanıtım, logolu hesap bağlantıları; sayfa, proje ve iletişim bağlantıları | Dar ekranda iki sütun |
| `SceneBackdrop` | Statik görsel ve 3D katmanı | Statik, canlı |
| `SceneStage` | Ana sayfa dışında 3D nesnenin kutusu, statik görseliyle | Statik, canlı |
| `PageHead` | Liste ve 404 başlığı: solda yazı, sağda nesne; telefonda nesne üstte | |
| Parça etiketi | Bölüm bağlantısı, parçasına çizgiyle bağlı | Normal, üzerine gelme, odak |

Kartta tek bağlantı başlıktadır; ekran okuyucu tekrar duymaz. Hareket yalnızca `opacity` ve `transform` ile yapılır, içerik görünmek için animasyon beklemez, `prefers-reduced-motion` açıkken süreler sıfırlanır.

## 4. Ekranlar

### 4.1 Ana sayfa

| Sıra | Bölüm | Yükseklik | 3D |
|---|---|---|---|
| 1 | Hero: ad, rol, eylemler | 100svh | Bütün nesne |
| 2 | Kısa tanıtım: özetin ilk cümlesi büyük, altında okul | 100svh | Çipe yaklaşma; yazının tarafı karanlığa karışır |
| 3 | Bölümlere giriş | 220svh, sabitlenmiş | Parçalar ayrılır |
| 4 | Öne çıkan projeler (TÜBİTAK dahil en fazla 3) | İçerik kadar | Arkada loş; dar ekranda çekilir |
| 5 | Yarışmalar | İçerik kadar | Durur |
| 6 | Deneyim ve teknolojiler | İçerik kadar | Durur |
| 7 | İletişim: logolu e-posta, LinkedIn, GitHub | 100svh | Yeniden toplanmış |

3D kapalıyken 2., 3. ve 7. bölümler içerik yüksekliğine iner, etiketler bağlantı listesi olur. Geniş ve yatay ekranda (en az 64rem ve 4:3) etiketler parçaların sağında durur; diğer ekranlarda nesnenin altında, parçalarla aynı sıradadır.

```text
┌──────────────────────────────────────────────────────────────┐
│ Berat Ağca                     Projeler  Yarışmalar  Hakkımda │
│                                                              │
│  Berat Ağca                              ╱▔▔▔▔▔▔▔▔╲          │
│  .NET ile B2B ve POS                    ▕  3D nesne ▏        │
│  sistemleri geliştiriyorum               ╲▁▁▁▁▁▁▁▁╱          │
│                                                              │
│  [Projeleri incele]  [Hakkımda]                              │
└──────────────────────────────────────────────────────────────┘
```

Telefonda nesne üst %45'te, metin ve düğmeler altındadır.

### 4.2 Diğer sayfalar

- **3D:** nesne her sayfada kendi kutusundadır (`SceneStage`), yazının üstüne binmez.
- **Hakkımda:** geniş ekranda sağda sabit duran 3D nesne ve bölüm listesi, solda başlık ve kutular: eğitim, deneyim, gönüllü çalışma, sertifikalar, diller, logolu ve gruplanmış teknolojiler (altında kullanıldığı projeler), iletişim. Portre isteğe bağlı.
- **Projeler:** ilk proje geniş; kalanlar üçün katıysa üç, değilse iki sütun. Üçlü ızgara 64rem altında yatay kartlara, telefonda tek sütuna döner. TÜBİTAK 2209-A projesi "Araştırma" etiketini taşır. Filtre yoktur; proje sayısı 8'i geçince yeniden değerlendirilir.
- **Proje detayı:** projenin renginde başlayan başlık alanı (ad, özet, bağlantılar, kapak), solda gövde, sağda okurken görünen 3D nesne ve bilgi kutusu (rol, tarih, durum, teknolojiler; araştırmada program), sonunda ilgili yarışma ve sonraki proje.
- **Yarışmalar:** yeniden eskiye. Derece metinle yazılır, yalnızca renkle anlatılmaz.
- **404:** "Bu sayfa bulunamadı", ana sayfa düğmesi ve menüdeki sayfalar.

### 4.3 Durumlar

| Durum | Davranış |
|---|---|
| Bölümün içeriği yok | Bölüm ve menü öğesi üretilmez |
| Kod kapalı | "Kod paylaşıma kapalı" yazar, ölü düğme gösterilmez |
| 3D yükleniyor veya desteklenmiyor | Statik görsel; düğme yoktur |

## 5. 3D nesne: katmanlı işlem modülü

Avuç içi boyutunda, hayali bir bilgisayar modülü. Gerçek bir ürünü veya markayı taklit etmez. Birim milimetre, y yukarı; kapalıyken 64 × 64 × 15 mm.

| Parça | Genişlik × derinlik | Kapalıyken y | Kalkış | Sıra | Malzeme | Bağlantı |
|---|---|---|---|---|---|---|
| Cam (`glass`) | 57,6 × 57,6 | 13,0 – 15,0 | 62 | 1,0 | Cam | Hakkımda |
| Çerçeve (`frame`) | 64 × 64, iç açıklık 58 | 3,0 – 15,0 | 50 | 0,85 | Saten yüz, parlak pah | |
| Çip (`chip`) | 24 × 24 | 10,6 – 12,6 | 24 | 0,65 | Koyu metal, kazınmış "BA" | Projeler |
| Devre plakası (`board`) | 56 × 56 | 9,0 – 10,6 | 14 | 0,5 | Mat koyu, metalik yollar | Teknolojiler |
| Soğutucu (`heatsink`) | 48 × 48, 12 kanat | 3,0 – 9,0 | 6 | 0,3 | Fırçalanmış metal | Yarışmalar |
| Taban (`base`) | 64 × 64 | 0 – 3,0 | 0 | 0 | Saten metal | |

Kalkışlar, ayrık durumda çip çerçevenin ön duvarının arkasında kalmayacak biçimde seçildi.

```ts
// e: 0 kapalı, 1 tamamen ayrık. order: 1 önce ayrılır, son döner.
const delay = (1 - part.order) * 0.42;
const t = smoothstep(clamp((e - delay) / 0.58, 0, 1));
part.object.position.y = part.baseY + part.lift * t;
```

**Kamera durakları.** `frame`, ekranın dar kenarına kaç mm sığacağıdır; aynı durak telefonda ve monitörde çalışır. Kod karşılığı `src/scene/cues.ts` dosyasıdır.

| Bölüm | Konum | `frame` | Eğim | Dönüş | Ayrılma | Masaüstünde yana kayma | Telefonda yukarı kayma |
|---|---|---|---|---|---|---|---|
| Hero | 0 | 120 | 55° | 35° | 0 | 0,2 | 0,2 |
| Kısa tanıtım | 0,5 | 40 | 30° | 15° | 0 | -0,2 | 0,2 |
| Ayrışma başı | 0,1 | 110 | 65° | 40° | 0 | 0 | 0,1 |
| Ayrışma ortası | 0,6 | 125 | 72° | 60° | 1 | 0 | 0,1 |
| Ayrışma sonu | 1 | 125 | 72° | 75° | 1 | 0 | 0,1 |
| Projeler | 0 | 75 | 48° | 110° | 0 | 0,3 (yukarı 0,25) | 1,1 |
| İletişim | 0,5 | 130 | 55° | 35° | 0 | 0,2 | 0,2 |

Diğer sayfalarda kayma yoktur, nesne kutusunun ortasındadır:

| Sayfa | Konum | `frame` | Eğim | Dönüş | Ayrılma |
|---|---|---|---|---|---|
| Hakkımda ve detaylar | 0 / 0,35 / 0,65 / 1 | 96 / 128 / 128 / 96 | 55° / 70° / 70° / 55° | 35° / 80° / 145° / 215° | 0 / 1 / 1 / 0 |
| Listeler (başlık ekrandan çıkarken) | 0 / 0,5 ekran | 96 / 128 | 55° / 70° | 35° / 100° | 0 / 1 |
| 404 | 0 | 128 | 70° | 60° | 1 |

```ts
const distance = frame / 2 / Math.tan(fov / 2) / Math.min(1, aspect);
```

**Işık ve malzeme**

- Bir ana softbox ve iki şerit ışık, `PMREMGenerator` ile ortam dokusuna çevrilir. İşaretçi ortamı en fazla ±12° döndürür; dokunmatikte bu etki yoktur.
- Metal yüzlerde `roughness` ~0,3, pahta ~0,12. Pah 0,1 – 0,5 mm'dir; 0,05 mm ekranda bir pikselden ince kaldığı için büyütüldü. three.js pahı dışa büyüttüğü için ölçüden düşülür.
- Camda `transmission` kullanılmaz (ek çizim geçişi ister); yalnızca yansıması çizilir. ACES ton eşleme her kademede, bloom yalnızca `high` kademededir.
- Statik görsel hero durağından 2× alınır; masaüstü ve mobil için ayrı AVIF/WebP derlemede üretilir. Sahnenin görünümü değişince CI'daki `screenshots-chromium-*` çıktılarından `poster-wide.png` ve `poster-tall.png`, `src/assets/` altına kopyalanır.

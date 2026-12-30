# Mimari – Berat Ağca Kişisel Site ve Portföy

**Durum:** Taslak, G2 onayı bekliyor (2026-12-29)

Bu belge sistemin nasıl kurulduğunu anlatır. Gerekçeler ADR'lerde (Bölüm 7), gereksinimler `docs/requirements.md`'dedir.

## 1. Genel bakış

Site derleme sırasında HTML'e dönüşür. Sunucu ve veritabanı yoktur. Tarayıcıda yalnızca ana sayfanın 3D katmanı JavaScript çalıştırır.

```mermaid
flowchart LR
  subgraph Derleme["Derleme (GitHub Actions)"]
    MD["Markdown + görseller"] --> V["Şema doğrulama"]
    V --> A["Astro sayfa üretimi"]
    A --> D["dist/"]
  end
  D --> P["GitHub Pages"]
  P --> H["HTML + CSS"]
  H --> E{"3D uygun mu?"}
  E -- "hayır" --> S["Statik görsel"]
  E -- "evet" --> T["Sahne paketi (tembel)"]
  T --> C["Canvas"]
```

**Bugünkü durum:** sayfalar ve içerik koleksiyonları vardır. sahne ve köprü katmanları ana sayfaya bağlıdır. Yalnızca yerelde ve örnek içerikte üretilen `/prototip/` sayfası, sahneyi tek başına ölçmek içindir. İlerleme `todo.md`'dedir.

## 2. Katmanlar

| Katman | Sorumluluk | Bilmediği |
|---|---|---|
| İçerik (`src/content`) | Gerçekler ve metinler | Görünüm |
| Erişim (`src/lib/content.ts`, `content-rules.ts`) | Taslak filtresi, sıralama, ilişkiler | HTML |
| Sayfa (`src/pages`, `src/layouts`, `src/components`) | Anlamsal HTML ve stil | three.js |
| Köprü (`src/scripts/scene-loader.ts`, `scene-policy.ts`) | Uygunluk, tembel yükleme, geri dönüş | Sahnenin içi |
| Sahne (`src/scene`) | Geometri, ışık, kamera, kalite | İçerik ve sayfa yapısı |

Bağımlılık yukarıdan aşağıya tek yönlüdür. `three` yalnızca `src/scene` içinden alınır; ESLint denetler.

## 3. Sayfalar

| Yol | Kaynak |
|---|---|
| `/` | Profil, öne çıkan projeler, yarışmalar, iletişim, 3D |
| `/hakkimda/` | Özgeçmiş, teknolojiler, CV |
| `/projeler/`, `/projeler/<slug>/` | `projects` koleksiyonu (yazılım ve araştırma); yayında proje yoksa üretilmez |
| `/yarismalar/`, `/yarismalar/<slug>/` | `competitions` koleksiyonu; yayında yarışma yoksa üretilmez |
| `/404.html` | Yön gösteren hata sayfası |
| `/sitemap.xml`, `/robots.txt` | Yayındaki sayfalardan üretilir |

Başlık, canonical ve Open Graph etiketlerini `BaseLayout.astro`, JSON-LD kayıtlarını `src/lib/structured-data.ts` üretir. Paylaşım görseli `public/paylasim.jpg` dosyasıdır; ad veya tanıtım değişince CI'daki `screenshots-chromium-*` çıktısından yenilenir.

## 4. İçerik modeli

Dosya adı adresi belirler: küçük harf, Türkçe karaktersiz, tireli (`seller-system`). Kesin kaynak `src/lib/content-schema.ts` dosyasıdır. Taslakta yalnızca `title` zorunludur; aşağıdaki zorunluluklar `draft: false` yazılınca uygulanır.

Testler, `CONTENT_DIR` ile `tests/fixtures/content` altındaki örnek içeriği `dist-sample/` klasörüne derler. Örnek içerik yayın çıktısına (`dist/`) girmez.

**Proje** (`src/content/projects/<slug>.md`)

| Alan | Zorunlu | Kural |
|---|---|---|
| `type` | Evet | `yazilim` veya `arastirma` |
| `title`, `summary`, `role` | Evet | `summary` en fazla 180 karakter; `role` kişisel katkıdır |
| `status` | Evet | `basvuru`, `gelistiriliyor`, `kullanimda`, `tamamlandi`, `arsiv`. `basvuru` yalnızca araştırmada kullanılır |
| `program` | Araştırmada | Ör. `TÜBİTAK 2209-A` |
| `evidence` | Koşullu | `https`. Araştırmada `status`, `basvuru` dışındaysa zorunlu (BR-04) |
| `startedAt`, `endedAt` | İlki | `"YYYY-AA"`, tırnak içinde; bitiş başlangıçtan önce olamaz |
| `skills` | Evet | En az 1, `skills.json` referansı |
| `cover` | Hayır | Görsel ve boş olmayan `alt`; görseller `src/content/projects/gorseller/` altındadır |
| `links` | Hayır | `repo`, `demo`; yalnızca `https` |
| `tone` | Hayır | Afişin ve başlık alanının rengi: `gri` (varsayılan), `mor`, `mavi`, `yesil`, `kiremit` |
| `featured`, `order`, `draft` | Hayır | `featured` en fazla 3; `draft` varsayılanı `true` |

Yazılım gövdesi: Sorun, Çözüm, Mimari ve kararlar, Sonuç, Öğrendiklerim. Araştırma gövdesi: Araştırma sorusu, Yöntem, Bulgular veya güncel durum, Katkım, Çıktılar.

**Yarışma** (`src/content/competitions/<slug>.md`): `title`, `summary`, `role`, `skills`, `organizer`, `date`, `team` (1 bireysel), `result` (`birincilik`, `ikincilik`, `ucunculuk`, `finalist`, `ozel-odul`, `katilim`), `draft`. `evidence` yalnızca `katilim` için isteğe bağlıdır. `project` ve `cover` isteğe bağlıdır.

**Profil** (`src/content/profile.json`): `name`, `headline`, `summary`, `github` ve `education` zorunludur. `email`, `linkedin`, `cv`, `experience`, `volunteering`, `certificates` ve `languages` verilmezse ilgili bölüm ve düğme üretilmez. CV, aynı klasördeki PDF'tir ve `/cv/<dosya>` adresinden iner. Tarihler bilindiği kadar yazılır: `YYYY`, `YYYY-AA` veya `YYYY-AA-GG`. `logo`, `src/assets/kurumlar/`; sertifikadaki `image`, `src/assets/sertifikalar/` altındaki dosyanın adıdır; `pinned` olan sertifika hep görünür. Tanımsız alan (telefon, adres) derlemeyi durdurur. Kesin kaynak: `src/lib/profile-schema.ts`.

**Yetenek** (`src/content/skills.json`): `id`, `name`, `group` (`dil`, `backend`, `masaustu-mobil`, `frontend`, `veritabani`, `arac`, `yaklasim`, `donanim`). Yüzde veya yıldızla seviye gösterilmez.

## 5. 3D sahne

### 5.1 Sözleşme

Sayfa ile 3D arasındaki tek arayüz:

```ts
export type PartId = 'glass' | 'frame' | 'chip' | 'board' | 'heatsink' | 'base';
export type QualityTier = 'low' | 'medium' | 'high';

export interface SceneOptions {
  canvas: HTMLCanvasElement; // her bağlamada yenisi verilir
  sections: ReadonlyMap<string, HTMLElement>; // kamera durağı -> bölüm
  labels?: ReadonlyMap<PartId, HTMLElement>; // parçaların yanına taşınan bağlantılar
  initialTier: QualityTier;
  adaptive?: boolean; // false: kademe sabit kalır (ölçüm ve test)
  signal: AbortSignal; // yükleme iptali
  onFatal(reason: 'context-lost' | 'too-slow'): void;
}

export interface SceneHandle {
  setPaused(paused: boolean): void;
  stats(): SceneStats; // kare, çizim çağrısı, GPU kaynağı sayıları
  dispose(): void; // tekrar çağrılabilir
}

/** İlk kare çizildiğinde çözülür. Hata olursa reddedilir ve kaynak bırakmaz. */
export function mountScene(options: SceneOptions): Promise<SceneHandle>;
```

### 5.2 Durumlar

`scene-loader.ts` durumu `html` öğesine `data-scene-state` olarak yazar; CSS ve testler buradan okur.

```mermaid
stateDiagram-v2
  [*] --> static
  static --> loading: uygun ve sahne görünür
  loading --> running: ilk kare hazır
  loading --> fallback: hata veya 30 sn aşımı
  running --> paused: sekme gizli, sahne ekran dışı
  paused --> running: tekrar görünür
  running --> recovering: webglcontextlost
  recovering --> running: 3 sn içinde geri geldi
  recovering --> fallback: gelmedi
  running --> fallback: en düşük kademede de yavaş
```

- `static`, `loading`, `recovering` ve `fallback` durumlarında statik görsel görünür; yükleme ekranı yoktur. `fallback`, o ziyarette (sekme oturumu) yeniden denenmez. Yükleme sürerken sayfadan ayrılmak arıza sayılmaz.
- Otomatik yükleme koşulları: WebGL 2 ekran kartıyla çalışıyor, `prefers-reduced-motion` ve `saveData` kapalı. Açma/kapama düğmesi yoktur (D-12). Yükleme sayfa boşa çıkınca başlar.
- Ana sayfada canvas ekranı kaplar ve bölümlerin arkasında durur (`SceneBackdrop`). Diğer sayfalarda kendi kutusundadır (`SceneStage`); kutu ekrandan çıkınca çizim durur.
- Sahne çalışırken `html` öğesinde `data-scene-expanded` bulunur ve bölümler ekran boyuna uzar. Açılıp kapanırken okunan bölüm yerinde kalır.

### 5.3 Çizim ve kalite

Kare yalnızca kaydırma, işaretçi, boyut veya kalite değişince istenir; değerler oturunca döngü durur. Kamera, bölüm konumundan saf fonksiyonla hesaplanır (`timeline.ts`). Kare içinde nesne oluşturulmaz ve düzen okunmaz. Geometri, malzeme, doku ve dinleyiciler `dispose()` içinde bırakılır.

| Kademe | Piksel oranı üst sınırı | Bloom | Cam |
|---|---|---|---|
| `high` | 2 | Var | Ortam yansıması ve pah |
| `medium` | 1,5 | Yok | Ortam yansıması |
| `low` | 1 | Yok | Yarı saydam basit malzeme |

Dar veya dokunmatik ekran `medium`, diğerleri `high` ile başlar. Son 60 karenin medyanı 25 ms'yi aşarsa bir kademe düşer ve geri çıkmaz. `low` kademede 40 ms aşılırsa `fallback`.

## 6. Kesişen kurallar

- TypeScript en katı ayardadır; `any` ve `@ts-ignore` yoktur. Kod adları İngilizce, metinler Türkçedir.
- Tasarım değerleri yalnızca `src/styles/tokens.css` içinde tanımlanır.
- Sayfada tek `h1` vardır. Tıklanan her şey `a` veya `button`'dır. `canvas` için `aria-hidden="true"`.
- Kapsayıcıda `overflow-x: clip` kullanılır; `hidden`, `position: sticky` davranışını bozar.
- `set:html` yalnızca depodaki güvenilir içerik içindir.
- GitHub Pages özel başlık ayarlatmaz. CSP `meta` ile verilir ve `frame-ancestors` desteklemez; statik sitede kabul edilen sınırdır. Betik ve stil özetlerini Astro üretir; `style` niteliği yazılmaz, CSP onu engeller.

## 7. Mimari kararlar

| ADR | Konu | Durum |
|---|---|---|
| [ADR-0001](adr/0001-teknoloji-yigini.md) | Statik site ve teknoloji yığını | Accepted |
| [ADR-0002](adr/0002-icerik-koleksiyonlari.md) | İçerik Markdown koleksiyonlarında | Accepted |
| [ADR-0003](adr/0003-3d-katmani.md) | 3D isteğe bağlı bir katmandır | Accepted |
| [ADR-0004](adr/0004-yayinlama.md) | GitHub Pages ve herkese açık depo | Proposed |

## 8. Riskler

| Risk | Etki | Önlem |
|---|---|---|
| İçeriğin sona kalması (D-04) | Site hazır ama yayınlanamaz | Eksikler `docs/requirements.md` Bölüm 7'de izlenir |
| 3D'nin telefonda takılması | Kötü ilk izlenim | Tembel yükleme, kademeler, gerçek telefonda ölçüm |
| Kapsamın büyümesi | Site hiç yayınlanmaz | 3D bitmeden de yayınlanabilir |
| İzinsiz müşteri, danışman veya araştırma bilgisi | Hukuki ve itibar riski | BR-05, BR-06 ve yayın öncesi kontrol |

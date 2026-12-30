# Berat Ağca | Portföy

Özgeçmişimi, projelerimi, TÜBİTAK 2209-A araştırma projemi ve yarışmalarımı bir araya getiren kişisel site. Astro ile statik olarak üretilir.

**Site:** [beratagca24-hash.github.io](https://beratagca24-hash.github.io)

## Yerelde çalıştırma

Node.js 22.23.4 veya üstü gerekir.

```sh
npm ci
npm run dev
```

Site `http://localhost:4321` adresinde açılır.

## Komutlar

| Komut                                   | İş                                                                  |
| --------------------------------------- | ------------------------------------------------------------------- |
| `npm run build`                         | Siteyi `dist/` içine üretir                                         |
| `npm run preview`                       | Üretilen siteyi yerelde sunar                                       |
| `npm run format`                        | Dosyaları biçimlendirir                                             |
| `npm run lint` / `npm run check`        | Kod kuralları / tip kontrolü                                        |
| `npm run test:unit`                     | Birim testleri                                                      |
| `npm run test:e2e`                      | Tarayıcı testleri. Önce `npx playwright install` ve `npm run build` |
| `npm run budget` / `npm run lighthouse` | Boyut ve performans bütçeleri. Önce `npm run build`                 |

## 3D prototip

Sahnenin ölçüm sayfası `npm run dev` çalışırken `http://localhost:4321/prototip/` adresinde açılır; yayınlanan siteye girmez. Telefonda denemek için aynı Wi-Fi ağında:

```sh
npm run dev -- --host
```

Terminalde yazan "Network" adresinin sonuna `/prototip/` eklenip telefonda açılır. Üstteki panel kademeyi, açılış süresini ve ortanca kare süresini gösterir; telefonda kare süresi hedefi en fazla 25 ms'dir.

## İçerik ekleme

Ad, tanıtım, eğitim, deneyim, sertifika, iletişim ve CV `src/content/profile.json` dosyasındadır; CV PDF'i aynı klasöre konur. Bu dosya değişince `npm run dev` yeniden başlatılır.

Yeni proje `src/content/projects/`, yeni yarışma `src/content/competitions/` altına tek Markdown dosyası olarak eklenir. Alanlar: [docs/architecture.md](docs/architecture.md) Bölüm 4. `draft: false` yazılana kadar içerik yayına çıkmaz; eksik veya kanıtsız içerik derlemeyi durdurur.

Dolu sayfaları örnek içerikle görmek için (PowerShell):

```powershell
$env:CONTENT_DIR = 'tests/fixtures/content'; npm run dev
```

Gerçek içeriğe dönmek için `Remove-Item Env:CONTENT_DIR` çalıştırılır.

## Testler

Testler GitHub Actions'ta çalışır; Actions kullanılamadığında yukarıdaki komutlarla yerelde de çalıştırılabilir. Her PR'da dokuz iş aynı anda başlar: statik kontroller, birim testleri, bütçeler ve üç tarayıcıda ikiye bölünmüş uçtan uca testler. Ayrıntı: [docs/test-strategy.md](docs/test-strategy.md).

## Geliştirme kuralları

- `main` her zaman yayınlanabilir durumdadır. Değişiklik dal ve PR ile girer: `feat/…`, `fix/…`, `content/…`, `docs/…`, `chore/…`
- Commit mesajları [Conventional Commits](https://www.conventionalcommits.org/) biçimindedir ve commit'ler imzalanır (GitHub "Verified").
- CI'daki bütün işler yeşil olmadan birleştirilmez.

## Dokümantasyon

- Gereksinimler ve karar günlüğü: [docs/requirements.md](docs/requirements.md)
- Mimari ve içerik modeli: [docs/architecture.md](docs/architecture.md)
- Mimari kararlar: [docs/adr/](docs/adr/)
- Tasarım sistemi ve 3D sahne: [docs/ui-guidelines.md](docs/ui-guidelines.md)
- Test stratejisi ve bütçeler: [docs/test-strategy.md](docs/test-strategy.md)
- Yayınlama: [docs/deployment.md](docs/deployment.md)
- Aşama planı: [todo.md](todo.md)

## Lisans

[MIT](LICENSE)

# Yayınlama

Son güncelleme: 2026-12-30.

## 1. Mevcut durum

- Site [beratagca24-hash.github.io](https://beratagca24-hash.github.io) adresinde, herkese açık bu depodan GitHub Pages ile yayınlanır ([ADR-0004](adr/0004-yayinlama.md)).
- Yayın kendiliğinden olur: `.github/workflows/deploy.yml`, `main` CI'dan geçince aynı commit'i derleyip yayınlar. Elle başlatmak için **Actions → Yayın → Run workflow** kullanılır.
- `astro.config.mjs` içindeki `site` değeri bu adrestir. Kullanıcı sitesi olduğu için `base` gerekmez.

## 2. Yeni içerik göndermeden önce

Depo herkese açıktır; taslaklar sitede görünmese de depoda okunur.

- Anahtar, telefon, açık adres ve müşteri verisi yok; PDF ve görsellerde kişisel veri ve EXIF kontrol edildi
- Müşteri, danışman ve ekip izinleri alındı (BR-05, BR-06)
- Commit'ler imzalı ve `noreply` adresiyle atılır (D-07)

## 3. Özel alan adı

Alan adı alınırsa **Settings → Pages → Custom domain** alanına yazılır, DNS kaydı eklenir ve `site` değeri değiştirilir. Eski adres yenisine yönlenir.

## 4. Yayın sonrası kontrol

- [ ] Ana sayfa, hakkımda, bir proje, TÜBİTAK projesi, bir yarışma ve 404 açılıyor
- [ ] CV iniyor; e-posta ve sosyal bağlantılar doğru
- [ ] Bir telefonda ve bir bilgisayarda denendi
- [ ] Paylaşım önizlemesi doğru

## 5. Geri alma

Hatalı PR GitHub'da **Revert** ile geri alınır ve birleştirilir; yayın kendiliğinden yenilenir. Yalnızca 3D sorunluysa `scene-loader` çağrısını kapatmak yeterlidir, site statik görselle devam eder.

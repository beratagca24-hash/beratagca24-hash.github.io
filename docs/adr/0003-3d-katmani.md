# ADR-0003: 3D isteğe bağlı bir katmandır

- **Status:** Accepted (nesneyi Berat seçti, 2026-12-29)
- **Date:** 2026-12-29

## Context

Berat, "3D Updated Guide" belgesindeki yaklaşımla showroom hissi istiyor. Belge bir ürün gösterisi için yazılmış; WebGL'siz tarayıcı, azaltılmış hareket, erişilebilirlik ve SEO'yu ele almıyor. Bir özgeçmiş sitesinde içerik her koşulda okunmalıdır.

## Decision

- HTML tek başına eksiksizdir. 3D yalnızca ana sayfada, uygun cihazda sonradan yüklenir ve kapatılabilir.
- Nesne, katmanlarına ayrılan bir işlem modülüdür; dört katman site bölümlerine açılır.
- Yalın `three` ve WebGL 2 kullanılır. Geometri `Shape`, `ExtrudeGeometry` ve `InstancedMesh` ile kodla üretilir.
- Tarayıcının kendi kaydırması kullanılır; kamera, bölüm kimliğine bağlı duraklardan saf fonksiyonla hesaplanır.
- Sahne yalnızca bir şey değişince çizilir. Üç kalite kademesi vardır ve yalnızca aşağı inilir.

## Consequences

- 3D hatası siteyi bozamaz; site 3D bitmeden de yayınlanabilir.
- Temel paket gzip ile 145 kB'dir ve ilk yüklemeye girmez.
- GPU kaynaklarını biz yönetiriz; `dispose` testi şarttır.
- Statik görsel ile sahne uyumlu tutulmalıdır. Geçici yavaşlık, ziyaret boyunca kaliteyi düşürebilir.

**Reddedilen seçenekler**

- **Barkodlu el terminali, kamera lensi:** İlki tek projeyi öne çıkarır, ikincisinin yazılımla bağı zayıftır.
- **Tam 3D site veya bütün sayfalarda 3D:** İlk içeriği geciktirir, pil ve dikkat harcar.
- **React Three Fiber, GSAP, Lenis:** Tek sahne için ek bağımlılık; kaydırmayı ele geçirmek erişilebilirliği bozabilir.
- **Hazır GLB, Spline, video:** İndirme boyutu, lisans veya dış çalışma zamanı getirir.
- **Rehberdeki SDF hattı, ses, blueprint modu, basılı tutma, telefon eğimi:** Bu nesne ve site için gereksiz karmaşıklık.

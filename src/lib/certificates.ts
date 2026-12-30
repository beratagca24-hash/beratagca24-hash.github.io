import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('../assets/sertifikalar/*.jpg', {
  eager: true,
  import: 'default',
});

/** Sertifikanın görseli. Adı yazılıp dosyası konmamış görsel derlemeyi durdurur. */
export function certificateImage(name: string): ImageMetadata {
  const image = files[`../assets/sertifikalar/${name}.jpg`];
  if (!image) throw new Error(`Sertifika görseli bulunamadı: ${name}.jpg`);
  return image;
}

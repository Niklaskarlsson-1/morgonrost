/** Höj när bilderna görs om. Webbläsare sparar dem i 30 dagar och skulle annars visa de gamla. */
const IMAGE_VERSION = 2;

/** Adressen till en färdig bild i public/bilder. */
export const imageUrl = (name: string, width: number) => `/bilder/${name}-${width}.webp?v=${IMAGE_VERSION}`;

/**
 * Bilderna finns färdiga i några storlekar i public/bilder (se scripts/bilder), så
 * servern behöver aldrig skala om något. Next frågar efter en bredd och får rätt fil.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return imageUrl(src, width);
}

/**
 * Bilderna finns färdiga i några storlekar i public/bilder (se scripts/bilder), så
 * servern behöver aldrig skala om något. Next frågar efter en bredd och får rätt fil.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return `${src}-${width}.webp`;
}

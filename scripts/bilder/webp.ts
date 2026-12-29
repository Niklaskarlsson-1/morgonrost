/**
 * Steg 3 av produktbilderna: gör renderingarna till WebP i de storlekar som sidan använder.
 * Kör: npx tsx scripts/bilder/webp.ts <mapp med renderingar>
 */
import { mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
if (!dir) throw new Error('Ange mappen med renderingar.');
const out = 'public/bilder';
mkdirSync(out, { recursive: true });

const WIDTHS: Record<string, number[]> = { hero: [1200, 2400], 'hero-mobil': [1000], 'hero-kvall': [1200, 2400], 'hero-mobil-kvall': [1000] };
const PRODUCT_WIDTHS = [160, 480, 960];
const GRAIN = 3;

/**
 * Svagt korn, som i ett foto. Utan det blir den jämna bakgrunden randig när bilden komprimeras.
 * Slumpen har fast startvärde, så att samma rendering alltid ger samma fil.
 */
function grain(pixels: Buffer, channels: number): Buffer {
  let seed = 1;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < pixels.length; i += channels) {
    const n = (random() + random() + random() - 1.5) * GRAIN;
    for (let c = 0; c < 3; c++) pixels[i + c] = Math.min(255, Math.max(0, Math.round(pixels[i + c] + n)));
  }
  return pixels;
}

for (const file of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
  const name = path.parse(file).name;
  for (const width of WIDTHS[name] ?? PRODUCT_WIDTHS) {
    const { data, info } = await sharp(path.join(dir, file)).resize(width).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await sharp(grain(data, info.channels), { raw: { width, height: info.height, channels: info.channels } })
      .webp({ quality: 90, effort: 6 })
      .toFile(`${out}/${name}-${width}.webp`);
  }
}

// Bilden som visas när länken delas.
await sharp(path.join(dir, 'hero.png')).resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 86 }).toFile('src/app/opengraph-image.jpg');

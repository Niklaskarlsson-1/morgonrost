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

const WIDTHS: Record<string, number[]> = { hero: [1200, 2400], 'hero-mobil': [1000] };
const PRODUCT_WIDTHS = [160, 480, 960];

for (const file of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
  const name = path.parse(file).name;
  for (const width of WIDTHS[name] ?? PRODUCT_WIDTHS) {
    await sharp(path.join(dir, file)).resize(width).webp({ quality: 90, effort: 6 }).toFile(`${out}/${name}-${width}.webp`);
  }
}

// Bilden som visas när länken delas.
await sharp(path.join(dir, 'hero.png')).resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 86 }).toFile('src/app/opengraph-image.jpg');

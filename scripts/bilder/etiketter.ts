/**
 * Steg 1 av produktbilderna: ritar påsarnas fram- och baksida som PNG.
 * Kör: npx tsx scripts/bilder/etiketter.ts <mapp>
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PRODUCTS, roastLabel, type Roast } from '../../src/lib/catalog.ts';
import { BAG_PRINTS } from './pasar.ts';

const out = process.argv[2];
if (!out) throw new Error('Ange en mapp att spara i.');
mkdirSync(out, { recursive: true });

const W = 900;
const H = 1750;
const HORIZON = 1010;
/** Solens mitt i förhållande till horisonten. */
const SUN_Y: Record<Roast, number> = { ljus: HORIZON - 275, mellan: HORIZON - 40, mork: HORIZON + 150 };
const SUN_R = 235;
/** Avstånd till påsens kant, så att texten inte går runt hörnen. */
const MARGIN = 138;

const FONT = `<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=block" rel="stylesheet">`;
const CSS = `*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Archivo;color:#fff}
.a{position:absolute}.brand{font-weight:800;font-stretch:112%;font-size:50px;letter-spacing:-.02em}
h1{font-weight:750;font-stretch:88%;font-size:86px;line-height:.98;letter-spacing:-.02em}
p,dt,dd{font-size:33px;line-height:1.35;font-weight:500}dl{display:grid;grid-template-columns:auto 1fr;gap:10px 34px}dt{opacity:.72}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });

for (const p of PRODUCTS.filter((x) => x.roast)) {
  const c = BAG_PRINTS[p.slug];
  const scene = `<svg class="a" style="inset:0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${c.sky}"/>
    <circle cx="${W / 2}" cy="${SUN_Y[p.roast!]}" r="${SUN_R}" fill="${c.sun}"/><rect y="${HORIZON}" width="${W}" height="${H}" fill="${c.ground}"/></svg>`;
  const front = `${scene}<div class="a" style="left:${MARGIN}px;right:${MARGIN - 20}px;top:${HORIZON + 62}px"><h1>${p.name}</h1></div>
    <div class="a" style="left:${MARGIN}px;right:${MARGIN}px;bottom:92px;display:flex;justify-content:space-between;align-items:end"><p>${p.origin === 'Blend' ? p.region : p.origin}<br>${roastLabel(p.roast!)}</p><span class="brand">Morgonrost</span></div>`;
  const rows = [
    ['Ursprung', p.region],
    ['Process', p.process],
    ['Höjd', p.altitude],
    ['Rostgrad', roastLabel(p.roast!)],
  ].filter(([, v]) => v);
  const back = `<svg class="a" style="inset:0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${c.sky}"/><rect y="${HORIZON}" width="${W}" height="${H}" fill="${c.ground}"/></svg>
    <div class="a" style="left:${MARGIN}px;right:${MARGIN}px;top:${HORIZON + 56}px"><h1 style="font-size:70px">${p.name}</h1><p style="font-size:36px;margin-top:22px">${p.notes!.join(', ')}</p></div>
    <dl class="a" style="left:${MARGIN}px;right:${MARGIN}px;bottom:92px">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  for (const [side, html] of [['front', front], ['back', back]]) {
    await page.setContent(`${FONT}<style>${CSS}</style><body>${html}</body>`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}/${p.slug}-${side}.png` });
  }
}

// Presentkortet är platt, så hela motivet är trycket.
await page.setViewportSize({ width: 1284, height: 810 });
await page.setContent(
  `${FONT}<style>${CSS} body{width:1284px;height:810px;background:#f7a823}</style><body><svg class="a" style="inset:0" width="1284" height="810"><circle cx="905" cy="500" r="235" fill="#fff0c2"/><rect y="500" width="1284" height="310" fill="#cf4320"/></svg>
  <span class="a brand" style="left:80px;top:70px;font-size:70px;color:#3a1206">Morgonrost</span><h1 class="a" style="left:80px;bottom:80px;font-size:120px">Presentkort</h1></body>`,
  { waitUntil: 'networkidle' }
);
await page.screenshot({ path: `${out}/presentkort.png` });
await browser.close();

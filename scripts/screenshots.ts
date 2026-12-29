/**
 * Tar skärmbilderna till README:n. Kräver att butiken körs på port 3000.
 * Kör: npx tsx scripts/screenshots.ts
 */
import { chromium } from '@playwright/test';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch();

async function shot(name: string, path: string, opts: { mobile?: boolean; prepare?: (page: import('@playwright/test').Page) => Promise<void> } = {}) {
  const page = await browser.newPage(
    opts.mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true } : { viewport: { width: 1440, height: 900 } }
  );
  await page.goto(BASE + path);
  await opts.prepare?.(page);
  // Dölj Nexts utvecklarikon.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: `docs/${name}.png` });
  await page.close();
}

await shot('startsida', '/');
await shot('produkter', '/produkter?kategori=kaffe&rost=ljus,mellan');
await shot('produkt', '/produkt/huila-el-mirador');
await shot('kassa', '/produkt/huila-el-mirador', {
  prepare: async (page) => {
    await page.getByRole('button', { name: 'Lägg i varukorgen' }).click();
    await page.goto(BASE + '/kassa');
    await page.getByRole('button', { name: /Slutför köp/ }).waitFor();
  },
});
await shot('mobil', '/produkt/yirgacheffe-kochere', { mobile: true });

await browser.close();
console.log('Skärmbilder sparade i docs/');

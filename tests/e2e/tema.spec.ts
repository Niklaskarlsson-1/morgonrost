import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const LIGHT = 'rgb(255, 255, 255)';
const DARK = 'rgb(21, 24, 29)';

test('följer datorns inställning tills besökaren väljer själv', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  expect(await background(page)).toBe(DARK);

  const toggle = page.getByRole('button', { name: 'Byt mellan ljust och mörkt läge' });
  await toggle.click();
  expect(await background(page)).toBe(LIGHT);
  await page.goto('/produkter');
  expect(await background(page)).toBe(LIGHT);

  // Tillbaka till samma läge som datorn: då följer sidan datorn igen.
  await toggle.click();
  expect(await background(page)).toBe(DARK);
  await page.reload();
  await page.emulateMedia({ colorScheme: 'light' });
  expect(await background(page)).toBe(LIGHT);
});

for (const path of ['/', '/produkter', '/produkt/huila-el-mirador', '/varukorg', '/kassa', '/logga-in', '/kundservice']) {
  test(`inga allvarliga tillgänglighetsfel i mörkt läge på ${path}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

for (const [colorScheme, wanted] of [['light', 'hero-'], ['dark', 'hero-kvall-']] as const) {
  test(`startsidan hämtar bara bilden för ${colorScheme}`, async ({ page }) => {
    const heroes: string[] = [];
    page.on('request', (r) => {
      const name = r.url().match(/\/bilder\/(hero.*-)\d+\.webp/)?.[1];
      if (name) heroes.push(name);
    });
    await page.emulateMedia({ colorScheme });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(heroes).toEqual([wanted]);
  });
}

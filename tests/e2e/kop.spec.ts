import { expect, test } from '@playwright/test';
import { addHuilaToCart, fillCheckout } from './helpers';

test('hela köpet: produkt → varukorg → kassa → bekräftelse', async ({ page }) => {
  const drawer = await addHuilaToCart(page);
  await expect(drawer).toContainText('139 kr');
  await drawer.getByRole('link', { name: 'Till kassan' }).click();

  await expect(page.getByRole('heading', { name: 'Kassa', level: 1 })).toBeVisible();
  await fillCheckout(page);
  await page.getByLabel('Rabattkod').fill('valkommen10');
  await page.getByRole('button', { name: 'Använd' }).click();
  await expect(page.getByText('10 % välkomstrabatt är tillagd.')).toBeVisible();
  await page.getByLabel(/Jag godkänner/).check();

  // 139 kr − 13,90 kr rabatt + 49 kr frakt till ombud.
  await page.getByRole('button', { name: /Slutför köp · 174,10\s?kr/ }).click();

  await expect(page).toHaveURL(/\/order\/[\w-]+\?ny=1/);
  await expect(page.getByRole('heading', { name: 'Tack för din beställning!' })).toBeInViewport();
  await expect(page.getByText(/Order #\d+/)).toBeVisible();
  await expect(page.getByRole('link', { name: /^Varukorg/ })).not.toContainText(/\d/);
});

/** Långsamt nät: knappen syns långt innan sidans JavaScript har laddat. */
test('ett klick innan sidan är klar går inte förlorat', async ({ page }) => {
  let release = () => {};
  const loaded = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\.js(\?|$)/, async (route) => {
    await loaded;
    await route.continue();
  });
  await page.goto('/produkt/huila-el-mirador', { waitUntil: 'commit' });
  await page.getByRole('group', { name: /Malning/ }).locator('label').nth(1).click();
  await page.getByRole('button', { name: 'Lägg i varukorgen' }).click();
  const chosen = await page.getByRole('group', { name: /Malning/ }).locator('label').nth(1).innerText();
  release();

  const drawer = page.getByRole('dialog', { name: /Tillagd i varukorgen/ });
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText(chosen);
  expect(new URL(page.url()).search).toBe('');
});

test('kassan visar en felsammanfattning som får fokus', async ({ page }) => {
  await addHuilaToCart(page);
  await page.goto('/kassa');
  await page.getByRole('button', { name: /Slutför köp/ }).click();

  const summary = page.getByRole('alert').filter({ hasText: 'Några uppgifter behöver rättas.' });
  await expect(summary).toBeFocused();
  await summary.getByRole('link', { name: /Postnumret/ }).click();
  await expect(page.getByLabel('Postnummer')).toBeFocused();
  await expect(page.getByLabel('Postnummer')).toHaveAttribute('aria-invalid', 'true');
});

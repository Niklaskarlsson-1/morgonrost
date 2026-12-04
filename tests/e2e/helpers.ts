import { expect, type Page } from '@playwright/test';

export const STOCK_SKU = 'huila-el-mirador:250g';

/** Lägger Huila El Mirador 250 g i varukorgen via produktsidan. */
export async function addHuilaToCart(page: Page) {
  await page.goto('/produkt/huila-el-mirador');
  await page.getByRole('group', { name: /Storlek/ }).locator('label', { hasText: '250 g' }).click();
  await expect(page.getByRole('radio', { name: /^250 g/ })).toBeChecked();
  await page.getByRole('button', { name: 'Lägg i varukorgen' }).click();
  const drawer = page.getByRole('dialog', { name: /Tillagd i varukorgen/ });
  await expect(drawer).toBeVisible();
  return drawer;
}

export async function fillCheckout(page: Page) {
  await page.getByLabel('E-post', { exact: true }).fill('e2e@exempel.se');
  await page.getByLabel('Mobilnummer', { exact: true }).fill('070-123 45 67');
  await page.getByLabel('För- och efternamn', { exact: true }).fill('Test Testsson');
  await page.getByLabel('Gatuadress', { exact: true }).fill('Kaffegatan 1');
  await page.getByLabel('Postnummer', { exact: true }).fill('41106');
  await page.getByLabel('Ort', { exact: true }).fill('Göteborg');
}

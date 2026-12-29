import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('filtren hamnar i URL:en och följer med bakåtknappen', async ({ page }) => {
  await page.goto('/produkter');
  await page.getByRole('group', { name: 'Rostgrad' }).getByLabel(/Ljus/).check();
  await expect(page).toHaveURL(/rost=ljus/);
  const count = await page.getByRole('heading', { level: 1 }).textContent();
  expect(count).toBeTruthy();

  await page.goBack();
  await expect(page).not.toHaveURL(/rost=/);
});

test('sökförslag kan väljas med tangentbordet', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('combobox', { name: /Sök/ }).first();
  await search.fill('huila');
  await expect(page.getByRole('option', { name: /Huila El Mirador/ })).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/produkt\/huila-el-mirador/);
});

test('en okänd produkt ger 404', async ({ page }) => {
  const res = await page.goto('/produkt/finns-inte');
  expect(res?.status()).toBe(404);
});

test('en trasigt kodad adress ger inget serverfel', async ({ request }) => {
  const res = await request.get('/produkt/%E0%A4%A');
  expect(res.status()).toBeLessThan(500);
});

test('en slutsåld vara hamnar inte i korgen även om man klickar innan lagret är känt', async ({ page }) => {
  await page.goto('/produkt/vattenkokare-svanhals', { waitUntil: 'commit' });
  await page.locator('form button[type="submit"].btn-primary').click({ force: true });
  await expect(page.getByRole('button', { name: 'Slut i lager' })).toBeDisabled();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('link', { name: 'Varukorg tom' })).toBeVisible();
});

test('inloggning med demokontot visar Mina sidor', async ({ page }) => {
  await page.goto('/logga-in');
  await page.getByLabel('E-post').fill('demo@morgonrost.test');
  await page.getByLabel('Lösenord', { exact: true }).fill('kaffe1234');
  await page.getByRole('button', { name: 'Logga in' }).click();
  await expect(page.getByRole('heading', { name: 'Hej Demo!' })).toBeVisible();

  await page.getByRole('button', { name: 'Logga ut' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/mina-sidor');
  await expect(page).toHaveURL(/\/logga-in\?till=/);
});

test('skapa konto loggar in direkt och nekar en upptagen e-post', async ({ page }) => {
  const email = `e2e-${Date.now()}@exempel.test`;
  const password = `e2e-${Math.random().toString(36).slice(2)}`;

  await page.goto('/skapa-konto');
  await page.getByLabel('För- och efternamn').fill('Ny Kund');
  await page.getByLabel('E-post').fill(email);
  await page.getByLabel('Lösenord', { exact: true }).fill('kort');
  await page.getByRole('button', { name: 'Skapa konto' }).click();
  await expect(page.getByText('Lösenordet behöver minst 8 tecken.')).toBeVisible();
  await expect(page.getByLabel('E-post')).toHaveValue(email);

  await page.getByLabel('Lösenord', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Skapa konto' }).click();
  await expect(page.getByRole('heading', { name: 'Hej Ny!' })).toBeVisible();
  await expect(page.getByText('Du har inga ordrar än.')).toBeVisible();

  await page.getByRole('button', { name: 'Logga ut' }).click();
  await page.goto('/skapa-konto');
  await page.getByLabel('För- och efternamn').fill('Ny Kund');
  await page.getByLabel('E-post').fill(email.toUpperCase());
  await page.getByLabel('Lösenord', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Skapa konto' }).click();
  await expect(page.getByText(/Det finns redan ett konto/)).toBeVisible();
});

for (const path of ['/', '/produkter', '/produkt/huila-el-mirador', '/varukorg', '/kassa', '/logga-in', '/kundservice']) {
  test(`inga allvarliga tillgänglighetsfel på ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

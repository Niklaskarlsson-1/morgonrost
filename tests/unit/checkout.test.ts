import { describe, expect, it } from 'vitest';
import { safeRedirect, signupSchema } from '@/lib/account';
import { checkoutSchema, fieldErrors, readCheckoutForm } from '@/lib/checkout';
import { hashPassword, verifyPassword } from '@/lib/password';

function form(values: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
}

const valid = {
  email: ' Anna@Exempel.se ',
  name: 'Anna Andersson',
  phone: '070-123 45 67',
  street: 'Kaffegatan 1',
  postalCode: '41106',
  city: 'Göteborg',
  shipping: 'ombud',
  payment: 'swish',
  terms: 'on',
  items: JSON.stringify([{ slug: 'huila-el-mirador', size: '500g', grind: 'hela', qty: 1 }]),
};

describe('kassaformuläret', () => {
  it('godkänner ett korrekt formulär och normaliserar värden', () => {
    const r = checkoutSchema.safeParse(readCheckoutForm(form(valid)));
    expect(r.success).toBe(true);
    expect(r.data?.email).toBe('anna@exempel.se');
    expect(r.data?.postalCode).toBe('411 06');
  });

  it('ger svenska felmeddelanden per fält', () => {
    const r = checkoutSchema.safeParse(readCheckoutForm(form({ ...valid, postalCode: '123', terms: '', email: 'anna' })));
    expect(r.success).toBe(false);
    const errors = fieldErrors(r.error!);
    expect(errors.postalCode).toMatch(/fem siffror/);
    expect(errors.terms).toMatch(/köpvillkoren/);
    expect(errors.email).toMatch(/e-postadress/);
  });

  it('behandlar trasig JSON i varukorgen som tom varukorg', () => {
    const r = checkoutSchema.safeParse(readCheckoutForm(form({ ...valid, items: '{inte json' })));
    expect(fieldErrors(r.error!).items).toBe('Varukorgen är tom.');
  });

  it('tillåter bara kända frakt- och betalsätt', () => {
    const r = checkoutSchema.safeParse(readCheckoutForm(form({ ...valid, shipping: 'drönare', payment: 'bitcoin' })));
    const errors = fieldErrors(r.error!);
    expect(errors.shipping).toBeDefined();
    expect(errors.payment).toBeDefined();
  });
});

describe('konton', () => {
  it('kräver minst 8 tecken i lösenordet', () => {
    const r = signupSchema.safeParse({ name: 'Anna', email: 'anna@exempel.se', password: 'kort' });
    expect(r.success).toBe(false);
  });

  it('hashar lösenord med salt och verifierar dem', async () => {
    const a = await hashPassword('hemligt-lösen');
    const b = await hashPassword('hemligt-lösen');
    expect(a).not.toBe(b);
    expect(await verifyPassword('hemligt-lösen', a)).toBe(true);
    expect(await verifyPassword('fel', a)).toBe(false);
  });

  it.each([
    ['/kassa', '/kassa'],
    ['https://ond.example', '/mina-sidor'],
    ['//ond.example', '/mina-sidor'],
    ['/\\ond.example', '/mina-sidor'],
    [undefined, '/mina-sidor'],
  ])('safeRedirect(%s) → %s', (input, expected) => {
    expect(safeRedirect(input)).toBe(expected);
  });
});

/**
 * Kassans formulär: samma schema används för att validera i webbläsaren och
 * på servern, så att felmeddelandena blir likadana.
 */
import { z } from 'zod';
import { MAX_QTY } from './cart';

export const PAYMENT_METHODS = [
  { id: 'kort', label: 'Kort', description: 'Visa eller Mastercard' },
  { id: 'faktura', label: 'Faktura', description: 'Betala inom 30 dagar' },
  { id: 'swish', label: 'Swish', description: 'Betala med mobilen' },
] as const;

export type PaymentId = (typeof PAYMENT_METHODS)[number]['id'];

const cartItem = z.object({
  slug: z.string().max(80),
  size: z.string().max(20).optional(),
  grind: z.string().max(20).optional(),
  qty: z.number().int().min(1).max(MAX_QTY),
});

export const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().email('Skriv en giltig e-postadress, t.ex. namn@exempel.se.'),
  name: z.string().trim().min(2, 'Skriv ditt för- och efternamn.').max(80, 'Namnet får vara högst 80 tecken.'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, 'Skriv ett telefonnummer, t.ex. 070-123 45 67.'),
  street: z.string().trim().min(3, 'Skriv gatuadressen.').max(100),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{3}\s?\d{2}$/, 'Postnumret ska vara fem siffror, t.ex. 411 06.')
    .transform((v) => `${v.replace(/\s/g, '').slice(0, 3)} ${v.replace(/\s/g, '').slice(3)}`),
  city: z.string().trim().min(2, 'Skriv orten.').max(60),
  shipping: z.enum(['ombud', 'hem', 'express'], { message: 'Välj ett fraktsätt.' }),
  payment: z.enum(['kort', 'faktura', 'swish'], { message: 'Välj ett betalsätt.' }),
  discountCode: z.string().trim().max(30).optional(),
  terms: z.literal('on', { message: 'Du behöver godkänna köpvillkoren.' }),
  items: z.array(cartItem).min(1, 'Varukorgen är tom.').max(50),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CheckoutField = keyof CheckoutInput;

/** Läser kassaformuläret. Varukorgen skickas med som JSON i ett dolt fält. */
export function readCheckoutForm(form: FormData): unknown {
  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === 'string' ? v : undefined;
  };
  let items: unknown = [];
  try {
    items = JSON.parse(text('items') ?? '[]');
  } catch {
    // Fel format ger "Varukorgen är tom" från schemat.
  }
  return {
    email: text('email') ?? '',
    name: text('name') ?? '',
    phone: text('phone') ?? '',
    street: text('street') ?? '',
    postalCode: text('postalCode') ?? '',
    city: text('city') ?? '',
    shipping: text('shipping'),
    payment: text('payment'),
    discountCode: text('discountCode') || undefined,
    terms: text('terms'),
    items,
  };
}

export type FieldErrors = Partial<Record<CheckoutField, string>>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as CheckoutField;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

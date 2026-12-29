/**
 * Varukorgen som ren logik: samma funktioner räknar priset i webbläsaren och
 * på servern när ordern läggs. Servern litar aldrig på priser från klienten,
 * bara på vilka artiklar och hur många.
 */
import { getProduct, stockSku, type Option, type Product } from './catalog';
import { vatIncluded } from './money';

export interface CartItem {
  slug: string;
  size?: string;
  grind?: string;
  qty: number;
}

export const MAX_QTY = 20;

export interface CartLine {
  key: string;
  product: Product;
  size?: Option;
  grind?: Option;
  qty: number;
  unitPrice: number;
  compareAt?: number;
  total: number;
  vatRate: number;
  sku: string;
  variant: string;
}

export function lineKey(item: Pick<CartItem, 'slug' | 'size' | 'grind'>): string {
  return [item.slug, item.size ?? '', item.grind ?? ''].join('|');
}

/** Gör en rad i varukorgen till en prissatt rad, eller null om artikeln inte längre finns. */
export function resolveLine(item: CartItem): CartLine | null {
  const product = getProduct(item.slug);
  if (!product || !Number.isInteger(item.qty) || item.qty < 1) return null;

  const size = product.sizes?.find((s) => s.id === item.size);
  const grind = product.grinds?.find((g) => g.id === item.grind);
  // Produkter med storlekar eller malning måste ha ett giltigt val.
  if (product.sizes && !size) return null;
  if (product.grinds && !grind) return null;
  if (!product.sizes && item.size) return null;
  if (!product.grinds && item.grind) return null;

  const qty = Math.min(item.qty, MAX_QTY);
  const unitPrice = size?.price ?? product.price;
  return {
    key: lineKey(item),
    product,
    size,
    grind,
    qty,
    unitPrice,
    compareAt: size ? size.compareAt : product.compareAt,
    total: unitPrice * qty,
    vatRate: product.vatRate,
    sku: stockSku(product.slug, size?.id),
    variant: [size?.label, grind?.label].filter(Boolean).join(', '),
  };
}

// --- Ändringar av varukorgen (används av klientens store) -------------------

export function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const key = lineKey(item);
  const existing = items.find((i) => lineKey(i) === key);
  if (!existing) return [...items, { ...item, qty: Math.min(item.qty, MAX_QTY) }];
  return items.map((i) => (i === existing ? { ...i, qty: Math.min(i.qty + item.qty, MAX_QTY) } : i));
}

export function setQty(items: CartItem[], key: string, qty: number): CartItem[] {
  if (qty < 1) return removeItem(items, key);
  return items.map((i) => (lineKey(i) === key ? { ...i, qty: Math.min(qty, MAX_QTY) } : i));
}

export function removeItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((i) => lineKey(i) !== key);
}

/** Läser en varukorg från localStorage och slänger allt som inte ser rätt ut. */
export function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const items: CartItem[] = [];
  for (const r of raw) {
    if (typeof r !== 'object' || r === null) continue;
    const { slug, size, grind, qty } = r as Record<string, unknown>;
    if (typeof slug !== 'string' || typeof qty !== 'number') continue;
    const item: CartItem = {
      slug,
      qty,
      ...(typeof size === 'string' ? { size } : {}),
      ...(typeof grind === 'string' ? { grind } : {}),
    };
    if (resolveLine(item)) items.push({ ...item, qty: Math.min(qty, MAX_QTY) });
  }
  return items;
}

// --- Frakt, rabatt och summering --------------------------------------------

export type ShippingId = 'ombud' | 'hem' | 'express';

export interface ShippingMethod {
  id: ShippingId;
  label: string;
  description: string;
  price: number;
  /** Gratis när varorna kostar minst så här mycket (efter rabatt). */
  freeFrom?: number;
}

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'ombud', label: 'Hämta hos ombud', description: '1–3 arbetsdagar', price: 4900, freeFrom: 49900 },
  { id: 'hem', label: 'Hemleverans', description: '1–3 arbetsdagar, kvällsleverans', price: 7900 },
  { id: 'express', label: 'Express', description: 'Dagen efter att vi skickat, före kl. 12', price: 12900 },
];

export const FREE_SHIPPING_FROM = 49900;
export const SHIPPING_VAT = 25;

export const DISCOUNT_CODES: Record<string, { percent: number; label: string }> = {
  VALKOMMEN10: { percent: 10, label: '10 % välkomstrabatt' },
};

export function findDiscount(code: string | undefined) {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  const discount = DISCOUNT_CODES[normalized];
  return discount ? { code: normalized, ...discount } : null;
}

export interface CartTotals {
  lines: CartLine[];
  itemCount: number;
  /** Varornas pris före rabatt. */
  subtotal: number;
  discount: number;
  discountCode: string | null;
  shipping: number;
  total: number;
  /** Moms som ingår, per momssats. */
  vat: { rate: number; amount: number }[];
  /** Hur mycket som saknas till fri frakt med ombud, eller 0. */
  freeShippingLeft: number;
}

export function priceCart(items: CartItem[], opts: { shipping?: ShippingId; discountCode?: string } = {}): CartTotals {
  const lines = items.map(resolveLine).filter((l): l is CartLine => l !== null);
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const discount = findDiscount(opts.discountCode);

  // Rabatten räknas per rad, så att momsen blir rätt för varje momssats.
  const vatByRate = new Map<number, number>();
  let discountTotal = 0;
  for (const l of lines) {
    const lineDiscount = discount ? Math.round((l.total * discount.percent) / 100) : 0;
    discountTotal += lineDiscount;
    vatByRate.set(l.vatRate, (vatByRate.get(l.vatRate) ?? 0) + vatIncluded(l.total - lineDiscount, l.vatRate));
  }

  const goods = subtotal - discountTotal;
  const method = SHIPPING_METHODS.find((m) => m.id === opts.shipping);
  const shipping = !method || lines.length === 0 ? 0 : method.freeFrom !== undefined && goods >= method.freeFrom ? 0 : method.price;
  if (shipping > 0) {
    vatByRate.set(SHIPPING_VAT, (vatByRate.get(SHIPPING_VAT) ?? 0) + vatIncluded(shipping, SHIPPING_VAT));
  }

  return {
    lines,
    itemCount: lines.reduce((n, l) => n + l.qty, 0),
    subtotal,
    discount: discountTotal,
    discountCode: discount?.code ?? null,
    shipping,
    total: goods + shipping,
    vat: [...vatByRate].sort((a, b) => a[0] - b[0]).map(([rate, amount]) => ({ rate, amount })),
    freeShippingLeft: lines.length === 0 ? FREE_SHIPPING_FROM : Math.max(0, FREE_SHIPPING_FROM - goods),
  };
}

/** Kostnaden för ett fraktsätt med den här varukorgen, för att visa i kassan. */
export function shippingPrice(method: ShippingMethod, goods: number): number {
  return method.freeFrom !== undefined && goods >= method.freeFrom ? 0 : method.price;
}

import { randomBytes } from 'node:crypto';
import type { Prisma, PrismaClient } from '@prisma/client';
import { priceCart, SHIPPING_METHODS } from './cart';
import { PAYMENT_METHODS, type CheckoutInput } from './checkout';
import { REFILL_AFTER_MS, startQuantity } from './stock-levels';

export class OutOfStockError extends Error {
  constructor(public readonly names: string[]) {
    super(`Slut i lager: ${names.join(', ')}`);
  }
}

export class EmptyCartError extends Error {
  constructor() {
    super('Varukorgen är tom.');
  }
}

/**
 * Demobutiken får aldrig leveranser, så en artikel som ingen har köpt på ett dygn fylls på
 * till startsaldot. Villkoren ligger i själva uppdateringen, så ett köp som görs samtidigt
 * skrivs inte över.
 */
export async function refillStock(db: PrismaClient, skus: string[], now = Date.now()) {
  const updatedAt = { lt: new Date(now - REFILL_AFTER_MS) };
  for (const sku of skus) {
    const quantity = startQuantity(sku);
    await db.stock.updateMany({ where: { sku, updatedAt, quantity: { lt: quantity } }, data: { quantity } });
  }
}

/**
 * Lägger en order. Priserna räknas om här från katalogen; klienten skickar
 * bara vilka artiklar och hur många. Lagret minskas i samma transaktion som
 * ordern skapas, med ett villkor (quantity >= antal), så att två kunder inte
 * kan köpa den sista påsen samtidigt.
 */
export async function createOrder(db: PrismaClient, input: CheckoutInput, userId: string | null) {
  const totals = priceCart(input.items, { shipping: input.shipping, discountCode: input.discountCode });
  if (totals.lines.length === 0) throw new EmptyCartError();

  // Samma artikel kan finnas på flera rader (t.ex. olika malning), så summera per lagerartikel.
  const perSku = new Map<string, { qty: number; name: string }>();
  for (const l of totals.lines) {
    const entry = perSku.get(l.sku) ?? { qty: 0, name: `${l.product.name}${l.size ? ` ${l.size.label}` : ''}` };
    entry.qty += l.qty;
    perSku.set(l.sku, entry);
  }

  // Alla ordrar låser artiklarna i samma ordning. Annars kan två köp vänta på varandra (deadlock).
  const wanted = [...perSku].sort(([a], [b]) => (a < b ? -1 : 1));
  await refillStock(
    db,
    wanted.map(([sku]) => sku)
  );

  const publicToken = randomBytes(18).toString('base64url');
  const vat = totals.vat.reduce((sum, v) => sum + v.amount, 0);

  return db.$transaction(async (tx: Prisma.TransactionClient) => {
    const missing: string[] = [];
    for (const [sku, { qty, name }] of wanted) {
      const { count } = await tx.stock.updateMany({
        where: { sku, quantity: { gte: qty } },
        data: { quantity: { decrement: qty } },
      });
      if (count === 0) missing.push(name);
    }
    // Ett kastat fel rullar tillbaka hela transaktionen, även lagret som redan minskats.
    if (missing.length) throw new OutOfStockError(missing);

    return tx.order.create({
      data: {
        publicToken,
        userId,
        email: input.email,
        name: input.name,
        phone: input.phone,
        street: input.street,
        postalCode: input.postalCode,
        city: input.city,
        shippingMethod: SHIPPING_METHODS.find((m) => m.id === input.shipping)!.label,
        paymentMethod: PAYMENT_METHODS.find((m) => m.id === input.payment)!.label,
        discountCode: totals.discountCode,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        vat,
        total: totals.total,
        items: {
          create: totals.lines.map((l) => ({
            slug: l.product.slug,
            sku: l.sku,
            name: l.product.name,
            variant: l.variant,
            unitPrice: l.unitPrice,
            quantity: l.qty,
            vatRate: l.vatRate,
          })),
        },
      },
      select: { id: true, number: true, publicToken: true, total: true },
    });
  });
}

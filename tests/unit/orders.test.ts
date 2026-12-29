import { PrismaClient } from '@prisma/client';
import { afterAll, beforeEach, describe, expect, inject, it } from 'vitest';
import type { CartItem } from '@/lib/cart';
import type { CheckoutInput } from '@/lib/checkout';
import { createOrder, EmptyCartError, OutOfStockError, refillStock } from '@/lib/orders';

const db = new PrismaClient({ datasourceUrl: inject('databaseUrl') });
afterAll(() => db.$disconnect());

const SKU = 'kirinyaga-karimikui:250g';
const item = (qty: number, grind = 'hela'): CartItem => ({ slug: 'kirinyaga-karimikui', size: '250g', grind, qty });

function input(items: CartItem[], extra: Partial<CheckoutInput> = {}): CheckoutInput {
  return {
    email: 'anna@exempel.se',
    name: 'Anna Andersson',
    phone: '0701234567',
    street: 'Kaffegatan 1',
    postalCode: '411 06',
    city: 'Göteborg',
    shipping: 'hem',
    payment: 'faktura',
    terms: 'on',
    items,
    ...extra,
  };
}

async function stock() {
  return (await db.stock.findUniqueOrThrow({ where: { sku: SKU } })).quantity;
}

beforeEach(async () => {
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.stock.deleteMany();
  await db.stock.create({ data: { sku: SKU, quantity: 3 } });
});

describe('createOrder', () => {
  it('sparar ordern med serverns priser och minskar lagret', async () => {
    const order = await createOrder(db, input([item(2)], { discountCode: 'VALKOMMEN10' }), null);
    const saved = await db.order.findUniqueOrThrow({ where: { id: order.id }, include: { items: true } });

    expect(await stock()).toBe(1);
    expect(saved.number).toBeGreaterThanOrEqual(10001);
    expect(saved.discount).toBe(Math.round(saved.subtotal / 10));
    expect(saved.total).toBe(saved.subtotal - saved.discount + saved.shipping);
    expect(saved.items).toHaveLength(1);
    expect(saved.items[0]).toMatchObject({ sku: SKU, quantity: 2, vatRate: 6 });
    expect(order.publicToken.length).toBeGreaterThanOrEqual(24);
  });

  it('räknar ihop samma lagerartikel med olika malning', async () => {
    await expect(createOrder(db, input([item(2, 'hela'), item(2, 'filter')]), null)).rejects.toBeInstanceOf(OutOfStockError);
    expect(await stock()).toBe(3);
  });

  it('säljer aldrig mer än lagret när två köper samtidigt', async () => {
    const results = await Promise.allSettled([
      createOrder(db, input([item(2)]), null),
      createOrder(db, input([item(2)]), null),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((r) => r.status === 'rejected') as PromiseRejectedResult;
    expect(rejected.reason).toBeInstanceOf(OutOfStockError);
    expect(await stock()).toBe(1);
    expect(await db.order.count()).toBe(1);
  });

  it('låser sig inte när flera köper samma varor i olika ordning', async () => {
    const other: CartItem = { slug: 'huila-el-mirador', size: '250g', grind: 'hela', qty: 1 };
    await db.stock.create({ data: { sku: 'huila-el-mirador:250g', quantity: 40 } });
    await db.stock.update({ where: { sku: SKU }, data: { quantity: 40 } });
    await Promise.all(
      Array.from({ length: 12 }, (_, i) => createOrder(db, input(i % 2 ? [item(1), other] : [other, item(1)]), null))
    );
    expect(await stock()).toBe(28);
  });

  it('fyller på en artikel först när ingen har köpt den på ett dygn', async () => {
    await db.stock.update({ where: { sku: SKU }, data: { quantity: 1 } });
    await refillStock(db, [SKU]);
    expect(await stock()).toBe(1);
    await refillStock(db, [SKU], Date.now() + 25 * 60 * 60_000);
    expect(await stock()).toBe(3);
  });

  it('nekar en tom varukorg', async () => {
    await expect(createOrder(db, input([{ slug: 'finns-inte', qty: 1 }]), null)).rejects.toBeInstanceOf(EmptyCartError);
  });
});

import 'server-only';
import { prisma } from './db';
import { refillStock } from './orders';
import { REFILL_AFTER_MS, startQuantity } from './stock-levels';

export type StockMap = Record<string, number>;

/** Lagersaldo för artiklarna. Saknas en artikel i databasen räknas den som slut. */
export async function getStock(skus: string[]): Promise<StockMap> {
  const rows = await prisma.stock.findMany({ where: { sku: { in: skus } } });
  const map: StockMap = Object.fromEntries(skus.map((s) => [s, 0]));
  const refill: string[] = [];
  for (const r of rows) {
    const due = r.quantity < startQuantity(r.sku) && Date.now() - r.updatedAt.getTime() > REFILL_AFTER_MS;
    map[r.sku] = due ? startQuantity(r.sku) : r.quantity;
    if (due) refill.push(r.sku);
  }
  if (refill.length > 0) await refillStock(prisma, refill);
  return map;
}

import 'server-only';
import { prisma } from './db';

/** Under så här många räknas en artikel som "få kvar". */
export const LOW_STOCK = 5;

export type StockMap = Record<string, number>;

/** Lagersaldo för artiklarna. Saknas en artikel i databasen räknas den som slut. */
export async function getStock(skus: string[]): Promise<StockMap> {
  const rows = await prisma.stock.findMany({ where: { sku: { in: skus } } });
  const map: StockMap = Object.fromEntries(skus.map((s) => [s, 0]));
  for (const r of rows) map[r.sku] = r.quantity;
  return map;
}

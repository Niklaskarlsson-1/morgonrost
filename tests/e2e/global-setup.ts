import { PrismaClient } from '@prisma/client';
import { STOCK_SKU } from './helpers';

/** Fyller på lagret för artikeln som testerna köper, så att de kan köras hur många gånger som helst. */
export default async function setup() {
  process.loadEnvFile?.('.env');
  const db = new PrismaClient();
  try {
    await db.stock.upsert({ where: { sku: STOCK_SKU }, update: { quantity: 40 }, create: { sku: STOCK_SKU, quantity: 40 } });
  } finally {
    await db.$disconnect();
  }
}

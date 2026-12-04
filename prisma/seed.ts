/**
 * Fyller på lagret och skapar ett demokonto. Kan köras flera gånger: befintligt
 * saldo och befintliga konton lämnas orörda, så att riktiga ordrar inte skrivs över.
 */
import { PrismaClient } from '@prisma/client';
import { allStockSkus } from '../src/lib/catalog.ts';
import { hashPassword } from '../src/lib/password.ts';

const prisma = new PrismaClient();

/** Några artiklar har lite eller inget i lager, så att det syns hur butiken hanterar det. */
export const SPECIAL_STOCK: Record<string, number> = {
  'nyamasheke-gitesi:1kg': 0,
  'kirinyaga-karimikui:250g': 3,
  'handkvarn-precis': 4,
  'vattenkokare-svanhals': 0,
};

export const DEMO_USER = { email: 'demo@morgonrost.test', name: 'Demo Kund', password: 'kaffe1234' };

async function main() {
  const skus = allStockSkus();
  for (const sku of skus) {
    await prisma.stock.upsert({
      where: { sku },
      create: { sku, quantity: SPECIAL_STOCK[sku] ?? 40 },
      update: {},
    });
  }

  const existing = await prisma.user.findUnique({ where: { email: DEMO_USER.email } });
  if (!existing) {
    await prisma.user.create({
      data: { email: DEMO_USER.email, name: DEMO_USER.name, passwordHash: await hashPassword(DEMO_USER.password) },
    });
  }
  console.log(`Lagret har ${skus.length} artiklar. Demokonto: ${DEMO_USER.email}`);
}

main().finally(() => prisma.$disconnect());

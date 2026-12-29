/**
 * Fyller på lagret och skapar ett demokonto. Kan köras flera gånger: befintligt
 * saldo och befintliga konton lämnas orörda, så att riktiga ordrar inte skrivs över.
 */
import { PrismaClient } from '@prisma/client';
import { allStockSkus } from '../src/lib/catalog.ts';
import { hashPassword } from '../src/lib/password.ts';
import { startQuantity } from '../src/lib/stock-levels.ts';

const prisma = new PrismaClient();

export const DEMO_USER = { email: 'demo@morgonrost.test', name: 'Demo Kund', password: 'kaffe1234' };

async function main() {
  const skus = allStockSkus();
  for (const sku of skus) {
    await prisma.stock.upsert({
      where: { sku },
      create: { sku, quantity: startQuantity(sku) },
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

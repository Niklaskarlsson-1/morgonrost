import 'server-only';
import { PrismaClient } from '@prisma/client';

// En enda klient per process. I utveckling laddas moduler om vid varje ändring,
// så klienten sparas på globalThis för att inte öppna nya anslutningar hela tiden.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

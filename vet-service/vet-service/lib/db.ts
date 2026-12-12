// Единый экземпляр Prisma Client для всего приложения.
// Импорт напрямую из .prisma/client (без обёртки @prisma/client),
// чтобы приложение работало автономно в изолированном окружении хостинга.
import { PrismaClient } from '.prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

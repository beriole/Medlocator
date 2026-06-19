import { PrismaClient } from '@prisma/client';

// Client Prisma unique réutilisé dans toute l'application.
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

export async function connectDatabase() {
  await prisma.$connect();
  console.log('✓ Base de données connectée (MariaDB/MySQL)');
}

export async function disconnectDatabase() {
  await prisma.$disconnect();
}

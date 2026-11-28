import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  // Adapter pg cho Prisma 7 (connection string từ env; build-time chưa cần DB thật).
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "postgresql://linkbio:linkbio@localhost:5432/linkbio" });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

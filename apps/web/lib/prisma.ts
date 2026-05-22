// apps/web/lib/prisma.ts
// Re-export Prisma client from the shared database package

export { prisma, type PrismaClient } from "@labinsight/database";
import { prisma } from "@labinsight/database";
export default prisma;

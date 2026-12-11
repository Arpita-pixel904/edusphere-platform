import { PrismaClient } from "@prisma/client";

let prismaInstance = null;

export function isPostgresEnabled() {
  return (
    process.env.PERSISTENCE_MODE === "postgres" &&
    Boolean(process.env.DATABASE_URL)
  );
}

export function getPrismaClient() {
  if (!isPostgresEnabled()) {
    return null;
  }
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
}
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaPool?: Pool;
};

const requiredDelegates = [
  "client",
  "expense",
  "generalReminder",
  "passwordVaultItem",
] as const;

const pool =
  globalForPrisma.prismaPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

const adapter = new PrismaPg(pool, {
  schema: process.env.DATABASE_SCHEMA || undefined,
});

function createPrismaClient() {
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function hasCurrentSchema(client?: PrismaClient) {
  return Boolean(
    client &&
      requiredDelegates.every(
        (delegate) => typeof client[delegate as keyof PrismaClient] === "object",
      ),
  );
}

function getPrismaClient() {
  if (!hasCurrentSchema(globalForPrisma.prisma)) {
    globalForPrisma.prisma = createPrismaClient();
  }

  return globalForPrisma.prisma!;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);

    return typeof value === "function" ? value.bind(client) : value;
  },
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaPool = pool;
} else {
  getPrismaClient();
}

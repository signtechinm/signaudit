import "dotenv/config";
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const { Pool } = pg;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${hash}`;
}

const email = process.env.SEED_ADMIN_EMAIL ?? "admin@signtech.local";
const password = process.env.SEED_ADMIN_PASSWORD ?? "SignTech@12345";
const name = process.env.SEED_ADMIN_NAME ?? "SignTech Admin";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

await prisma.user.upsert({
  where: { email },
  update: {
    name,
    role: "SUPER_ADMIN",
    isActive: true,
  },
  create: {
    name,
    email,
    role: "SUPER_ADMIN",
    isActive: true,
    passwordHash: hashPassword(password),
  },
});

await prisma.$disconnect();
await pool.end();

console.log(`Seeded admin user: ${email}`);
console.log(`Default password: ${password}`);

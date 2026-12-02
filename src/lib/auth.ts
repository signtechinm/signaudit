import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

const sessionCookie = "signtech_session";
const maxAgeSeconds = 60 * 60 * 8;

export const userRoles = [
  "SUPER_ADMIN",
  "ADMIN",
  "MANAGER",
  "ACCOUNTANT",
  "PROJECT_COORDINATOR",
  "STAFF",
  "VIEWER",
] as const;

export type UserRole = (typeof userRoles)[number];

export const adminRoles: UserRole[] = ["SUPER_ADMIN", "ADMIN"];

type SessionPayload = {
  userId: string;
  expiresAt: number;
};

function getSecret() {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new Error("NEXTAUTH_SECRET is required");
  }

  return secret;
}

function base64Url(input: string) {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

function verifySignature(payload: string, signature: string) {
  const expected = sign(payload);
  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);

  return (
    expectedBuffer.length === signatureBuffer.length &&
    timingSafeEqual(expectedBuffer, signatureBuffer)
  );
}

export async function createSession(userId: string) {
  const payload: SessionPayload = {
    userId,
    expiresAt: Date.now() + maxAgeSeconds * 1000,
  };
  const encoded = base64Url(JSON.stringify(payload));
  const token = `${encoded}.${sign(encoded)}`;
  const cookieStore = await cookies();

  cookieStore.set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.SIGNTECH_DESKTOP !== "true",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookie);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;

  if (!token) {
    return null;
  }

  const [payload, signature] = token.split(".");

  if (!payload || !signature || !verifySignature(payload, signature)) {
    return null;
  }

  const session = JSON.parse(
    Buffer.from(payload, "base64url").toString("utf8"),
  ) as SessionPayload;

  if (session.expiresAt < Date.now()) {
    return null;
  }

  return prisma.user.findFirst({
    where: {
      id: session.userId,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export function hasRole(user: { role: string }, allowedRoles: UserRole[]) {
  return allowedRoles.includes(user.role as UserRole);
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireUser();

  if (!hasRole(user, allowedRoles)) {
    redirect("/");
  }

  return user;
}

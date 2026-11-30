import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { clerkConfigured } from "@/lib/identity-config";
import { hasLocalAuthSchema } from "@/lib/local-auth-schema";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, randomUUID, scrypt as nodeScrypt, timingSafeEqual } from "node:crypto";
import prismadb from "@/lib/prismadb";
import type { Admin, AdminSession, AuthTokenType } from "@prisma/client";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth-constants";

function deriveKey(password: string, salt: Buffer, keyLength: number, options: { N: number; r: number; p: number }) {
  return new Promise<Buffer>((resolve, reject) => {
    nodeScrypt(password, salt, keyLength, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey as Buffer);
    });
  });
}
export { SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth-constants";
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derived = await deriveKey(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, encoded: string | null | undefined) {
  if (!encoded) return false;
  const [algorithm, n, r, p, saltValue, hashValue] = encoded.split("$");
  if (algorithm !== "scrypt" || !n || !r || !p || !saltValue || !hashValue) return false;
  try {
    const salt = Buffer.from(saltValue, "base64url");
    const expected = Buffer.from(hashValue, "base64url");
    const actual = await deriveKey(password, salt, expected.length, {
      N: Number(n), r: Number(r), p: Number(p),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function createSession(adminId: string) {
  const rawToken = randomBytes(32).toString("base64url");
  await prismadb.adminSession.create({
    data: {
      id: randomUUID(),
      tokenHash: digest(rawToken),
      adminId,
      expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),
    },
  });
  (await cookies()).set(SESSION_COOKIE, rawToken, cookieOptions());
}

export async function clearSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token && await hasLocalAuthSchema()) {
    await prismadb.adminSession.updateMany({
      where: { tokenHash: digest(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  store.set(SESSION_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export type SessionWithAdmin = AdminSession & { admin: Admin };

export async function getSession(): Promise<SessionWithAdmin | null> {
  const rawToken = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!rawToken || !await hasLocalAuthSchema()) return null;
  const session = await prismadb.adminSession.findUnique({
    where: { tokenHash: digest(rawToken) },
    include: { admin: true },
  });
  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null;
  return session;
}

const adminIdentity = { id: true, firstName: true, middleName: true, lastName: true, email: true } as const;

export const getCurrentAdmin = cache(async function getCurrentAdmin() {
  const session = await getSession();
  if (session) return { ...session.admin, provider: "password" as const };
  if (!clerkConfigured()) return null;
  const { userId } = await auth();
  if (!userId) return null;
  const admin = await prismadb.admin.findUnique({ where: { clerkId: userId }, select: adminIdentity });
  return admin ? { ...admin, provider: "clerk" as const } : null;
});

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/sign-in");
  return admin;
}

export async function createAuthToken(adminId: string, type: AuthTokenType) {
  const rawToken = randomBytes(32).toString("base64url");
  const ttl = type === "EMAIL_VERIFICATION" ? VERIFICATION_TTL_MS : RESET_TTL_MS;
  await prismadb.authToken.deleteMany({ where: { adminId, type } });
  await prismadb.authToken.create({
    data: {
      tokenHash: digest(rawToken),
      adminId,
      type,
      expiresAt: new Date(Date.now() + ttl),
    },
  });
  return rawToken;
}

export async function consumeAuthToken(rawToken: string, type: AuthTokenType) {
  const token = await prismadb.authToken.findFirst({
    where: { tokenHash: digest(rawToken), type, consumedAt: null, expiresAt: { gt: new Date() } },
  });
  if (!token) return null;
  const consumed = await prismadb.authToken.updateMany({
    where: { id: token.id, consumedAt: null },
    data: { consumedAt: new Date() },
  });
  return consumed.count === 1 ? token : null;
}

export function appUrl() {
  const candidate = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_APP_HOST_URL || "http://localhost:3000";
  try {
    const url = new URL(candidate.includes("://") ? candidate : `${candidate.startsWith("localhost") ? "http" : "https"}://${candidate}`);
    return ["http:", "https:"].includes(url.protocol) ? url.toString().replace(/\/$/, "") : "http://localhost:3000";
  } catch {
    return "http://localhost:3000";
  }
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

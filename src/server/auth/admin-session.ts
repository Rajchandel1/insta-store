import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { HttpError } from "@/server/http/errors";

const cookieName = "lume_admin_session";
const sessionLifetime = 8 * 60 * 60;

function configuredEmail() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || !process.env.ADMIN_PASSWORD_SALT || !process.env.ADMIN_PASSWORD_HASH || !process.env.AUTH_SECRET) {
    throw new Error("Admin login is not configured");
  }
  return email;
}

function signature(payload: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for admin sessions");
  return createHmac("sha256", secret).update(payload).digest();
}

function equal(left: Buffer, right: Buffer) {
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyAdminCredentials(email: string, password: string) {
  const expectedEmail = configuredEmail();
  const salt = Buffer.from(process.env.ADMIN_PASSWORD_SALT!, "base64url");
  const expectedHash = Buffer.from(process.env.ADMIN_PASSWORD_HASH!, "base64url");
  if (salt.length < 16 || expectedHash.length !== 64) {
    throw new Error("Admin password hash configuration is invalid");
  }

  const actualHash = scryptSync(password, salt, 64);
  return email.trim().toLowerCase() === expectedEmail && equal(actualHash, expectedHash);
}

export function adminSessionCookie() {
  const payload = Buffer.from(
    JSON.stringify({ email: configuredEmail(), expiresAt: Date.now() + sessionLifetime * 1000 }),
  ).toString("base64url");
  const token = `${payload}.${signature(payload).toString("base64url")}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionLifetime}${secure}`;
}

export function clearAdminSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${cookieName}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function adminSession() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;

  const [payload, encodedSignature, ...extra] = token.split(".");
  if (!payload || !encodedSignature || extra.length) return null;

  let actualSignature: Buffer;
  let data: { email?: unknown; expiresAt?: unknown };
  try {
    actualSignature = Buffer.from(encodedSignature, "base64url");
    if (!equal(signature(payload), actualSignature)) return null;
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    data.email !== configuredEmail() ||
    typeof data.expiresAt !== "number" ||
    data.expiresAt <= Date.now()
  ) {
    return null;
  }
  return { email: data.email };
}

export async function requireAdminSession() {
  const session = await adminSession();
  if (!session) throw new HttpError(401, "Admin sign-in required");
  return session;
}

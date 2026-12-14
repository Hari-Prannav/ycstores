import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "yc_admin_session";

function getExpectedUsername(): string {
  return (process.env.ADMIN_USERNAME || "yogcali").trim();
}

function getExpectedPassword(): string | null {
  const configured = process.env.ADMIN_PASSWORD || process.env.ADMIN_SECRET;
  if (configured) return configured.trim();
  if (process.env.NODE_ENV !== "production") return "ycstores-dev-admin";
  return null;
}

function getSigningSecret(): string | null {
  const configured = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (configured) return configured.trim();
  if (process.env.NODE_ENV !== "production") return "ycstores-dev-admin";
  return null;
}

function signToken(username: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`ycstores-admin-v2:${username}`)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const expectedPassword = getExpectedPassword();
  if (!expectedPassword || !password) return false;
  const expectedUser = getExpectedUsername();
  return (
    safeEqual(username.trim(), expectedUser) &&
    safeEqual(password.trim(), expectedPassword)
  );
}

export function getAdminCookieValue(): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;
  return signToken(getExpectedUsername(), secret);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = getSigningSecret();
  if (!secret) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return safeEqual(token, signToken(getExpectedUsername(), secret));
}

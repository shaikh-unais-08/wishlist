import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "wishlist_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 30;

function signingSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  }
  return secret;
}

function signature(expiresAt: string): string {
  return createHmac("sha256", signingSecret()).update(expiresAt).digest("base64url");
}

function safeEqual(left: string, right: string): boolean {
  const leftHash = createHmac("sha256", "wishlist-passcode").update(left).digest();
  const rightHash = createHmac("sha256", "wishlist-passcode").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

export async function hasValidSession(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const [expiresAt, suppliedSignature, extra] = token.split(".");
  if (!expiresAt || !suppliedSignature || extra || Number(expiresAt) <= Date.now()) return false;

  const expectedSignature = signature(expiresAt);
  return safeEqual(suppliedSignature, expectedSignature);
}

export async function requireSession(): Promise<void> {
  if (!(await hasValidSession())) redirect("/login");
}

export async function requireActionSession(): Promise<void> {
  if (!(await hasValidSession())) throw new Error("Unauthorized. Please sign in again.");
}

export async function signIn(passcode: string): Promise<boolean> {
  const expectedPasscode = process.env.APP_PASSCODE;
  if (!expectedPasscode) {
    throw new Error("APP_PASSCODE is not set. Add it to .env.local before signing in.");
  }
  return safeEqual(passcode, expectedPasscode);
}

export function createSessionToken(): { token: string; expires: Date } {
  const expires = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  const expiresAt = String(expires.getTime());
  return { token: `${expiresAt}.${signature(expiresAt)}`, expires };
}

export const sessionDurationSeconds = SESSION_DURATION_SECONDS;

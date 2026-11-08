/**
 * Konfigurasi & Helper Akses Demo Juri (CekLoker Live Demo Protection)
 * Digunakan untuk membatasi pemanggilan API LLM Gemini selama masa evaluasi/demo.
 *
 * The access code is only accepted by /api/demo-access. Every other route checks
 * the signed session token stored in the cookie, never the code itself.
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const DEMO_COOKIE_NAME = "ck_demo_access";
export const DEMO_SESSION_SECONDS = 30 * 24 * 60 * 60; // 30 hari

// Server-only. There are deliberately no defaults: demo access is disabled
// unless both DEMO_KEY and AUTH_SECRET are set.
function getConfig() {
  const key = process.env.DEMO_KEY?.trim() ?? "";
  const secret = (process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET)?.trim() ?? "";
  return key && secret ? { key, secret } : null;
}

function safeEqual(a: string, b: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

// The demo key is part of the signed data, so rotating it revokes old sessions.
function sign(expiresAt: number, key: string, secret: string): string {
  return createHmac("sha256", secret).update(`demo:${expiresAt}:${key}`).digest("base64url");
}

/**
 * Validasi apakah key yang diberikan cocok dengan kunci akses demo resmi
 */
export function isValidDemoKey(input: string): boolean {
  const config = getConfig();
  if (!config || !input) return false;
  return safeEqual(input.trim(), config.key);
}

export function createDemoToken(now = Date.now()): string {
  const config = getConfig();
  if (!config) throw new Error("Demo access is not configured.");
  const expiresAt = now + DEMO_SESSION_SECONDS * 1000;
  return `${expiresAt}.${sign(expiresAt, config.key, config.secret)}`;
}

export function isValidDemoToken(token?: string | null, now = Date.now()): boolean {
  const config = getConfig();
  if (!config || !token) return false;
  const [expiry, signature, ...rest] = token.split(".");
  const expiresAt = Number(expiry);
  if (!signature || rest.length > 0 || !Number.isSafeInteger(expiresAt) || expiresAt <= now) {
    return false;
  }
  return safeEqual(signature, sign(expiresAt, config.key, config.secret));
}

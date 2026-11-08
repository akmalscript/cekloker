/**
 * Brute-force protection for the demo access code.
 * Only failed attempts are counted: 5 per IP within 15 minutes.
 *
 * The counter lives in process memory (like the guest quota), so it resets on
 * restart and is not shared between server instances.
 */

import { isValidDemoKey } from "@/lib/demo-access";

export const MAX_FAILED_ATTEMPTS = 5;
export const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
export const TOO_MANY_ATTEMPTS_MESSAGE = "Terlalu banyak percobaan. Coba lagi nanti.";

const failures = new Map<string, { count: number; resetAt: number }>();

export type DemoAttempt =
  | { status: "granted" }
  | { status: "denied" }
  | { status: "blocked"; retryAfterSeconds: number };

/**
 * Clients can forge forwarding headers, so read only what our own proxy writes:
 * TRUSTED_IP_HEADER when set, otherwise the last x-forwarded-for entry (the one
 * appended by the nearest proxy).
 */
export function getClientIp(headers: Headers): string {
  const trusted = process.env.TRUSTED_IP_HEADER?.trim();
  const value = headers.get(trusted || "x-forwarded-for");
  return value?.split(",").at(-1)?.trim() || "unknown";
}

export function attemptDemoKey(ip: string, key: string, now = Date.now()): DemoAttempt {
  let record = failures.get(ip);
  if (record && record.resetAt <= now) {
    failures.delete(ip);
    record = undefined;
  }

  // Checked before the key, otherwise guessing could continue while blocked.
  if (record && record.count >= MAX_FAILED_ATTEMPTS) {
    return { status: "blocked", retryAfterSeconds: Math.ceil((record.resetAt - now) / 1000) };
  }

  if (isValidDemoKey(key)) return { status: "granted" };

  if (key.trim()) {
    if (record) {
      record.count += 1;
    } else {
      pruneExpired(now);
      failures.set(ip, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    }
  }
  return { status: "denied" };
}

function pruneExpired(now: number) {
  if (failures.size < 1000) return;
  for (const [ip, record] of failures) {
    if (record.resetAt <= now) failures.delete(ip);
  }
}

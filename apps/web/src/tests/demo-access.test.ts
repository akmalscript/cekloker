import { createDemoToken, isValidDemoToken } from "../lib/demo-access";
import { ATTEMPT_WINDOW_MS, attemptDemoKey, getClientIp, MAX_FAILED_ATTEMPTS } from "../lib/demo-attempts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function runTests() {
  console.log("=== Uji Akses Demo Juri ===\n");

  process.env.DEMO_KEY = "test-demo-key";
  process.env.AUTH_SECRET = "test-auth-secret";
  delete process.env.TRUSTED_IP_HEADER;

  const now = 1_000_000;

  const token = createDemoToken(now);
  assert(isValidDemoToken(token, now), "token baru harus valid");
  assert(!token.includes("test-demo-key"), "token tidak boleh memuat kunci");
  assert(!isValidDemoToken("test-demo-key", now), "kunci mentah bukan token");
  assert(!isValidDemoToken(`9${token}`, now), "masa berlaku yang diubah harus ditolak");
  assert(!isValidDemoToken(token, now + 31 * 24 * 60 * 60 * 1000), "token kedaluwarsa harus ditolak");
  process.env.DEMO_KEY = "rotated-key";
  assert(!isValidDemoToken(token, now), "ganti kunci harus mencabut token lama");
  process.env.DEMO_KEY = "test-demo-key";
  console.log("✓ Token sesi bertanda tangan, berbatas waktu, dan bisa dicabut");

  for (let i = 0; i < MAX_FAILED_ATTEMPTS * 3; i++) {
    assert(attemptDemoKey("1.1.1.1", "test-demo-key", now).status === "granted", "kunci benar tidak dihitung");
  }
  for (let i = 0; i < MAX_FAILED_ATTEMPTS; i++) {
    assert(attemptDemoKey("2.2.2.2", "salah", now).status === "denied", "percobaan salah ditolak");
  }
  const blocked = attemptDemoKey("2.2.2.2", "test-demo-key", now);
  assert(blocked.status === "blocked", "setelah 5 kali salah, IP diblokir termasuk untuk kunci benar");
  assert(attemptDemoKey("3.3.3.3", "test-demo-key", now).status === "granted", "IP lain tidak terdampak");
  assert(
    attemptDemoKey("2.2.2.2", "test-demo-key", now + ATTEMPT_WINDOW_MS).status === "granted",
    "blokir berakhir setelah 15 menit",
  );
  console.log("✓ 5 percobaan salah per IP per 15 menit");

  const headers = new Headers({ "x-forwarded-for": "6.6.6.6, 7.7.7.7", "x-real-ip": "8.8.8.8" });
  assert(getClientIp(headers) === "7.7.7.7", "pakai entri terakhir x-forwarded-for");
  process.env.TRUSTED_IP_HEADER = "x-real-ip";
  assert(getClientIp(headers) === "8.8.8.8", "pakai header tepercaya bila diatur");
  console.log("✓ IP klien diambil dari header proxy");

  delete process.env.AUTH_SECRET;
  delete process.env.NEXTAUTH_SECRET;
  assert(!isValidDemoToken(token, now), "tanpa AUTH_SECRET akses demo nonaktif");
  console.log("✓ Nonaktif bila konfigurasi tidak lengkap");

  console.log("\nSemua uji lulus.");
}

runTests();

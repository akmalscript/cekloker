import { NextRequest, NextResponse } from "next/server";
import { createDemoToken, DEMO_COOKIE_NAME, DEMO_SESSION_SECONDS } from "@/lib/demo-access";
import {
  attemptDemoKey,
  getClientIp,
  TOO_MANY_ATTEMPTS_MESSAGE,
  type DemoAttempt,
} from "@/lib/demo-attempts";

/** Kode akses yang diketik di modal. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { key?: unknown } | null;
  const key = typeof body?.key === "string" ? body.key : "";

  const attempt = attemptDemoKey(getClientIp(request.headers), key);
  if (attempt.status === "blocked") return tooManyAttempts(attempt);
  if (attempt.status === "denied") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  return withDemoCookie(NextResponse.json({ ok: true }));
}

/** Tautan demo: ?demo_key=... diteruskan ke sini oleh middleware. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const attempt = attemptDemoKey(getClientIp(request.headers), searchParams.get("demo_key") ?? "");
  if (attempt.status === "blocked") return tooManyAttempts(attempt);

  // Redirect in both cases so the code does not stay in the address bar.
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: safeRedirectPath(searchParams.get("next")) },
  });
  return attempt.status === "granted" ? withDemoCookie(response) : response;
}

function tooManyAttempts({ retryAfterSeconds }: Extract<DemoAttempt, { status: "blocked" }>) {
  return NextResponse.json(
    { ok: false, error: TOO_MANY_ATTEMPTS_MESSAGE },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}

function withDemoCookie(response: NextResponse) {
  response.cookies.set(DEMO_COOKIE_NAME, createDemoToken(), {
    path: "/",
    maxAge: DEMO_SESSION_SECONDS,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

/** Only same-site paths, to avoid an open redirect. */
function safeRedirectPath(value: string | null): string {
  const base = "http://internal.invalid";
  try {
    const url = new URL(value ?? "/", base);
    url.searchParams.delete("demo_key");
    const path = url.pathname + url.search;
    return url.origin === base && !path.startsWith("//") ? path : "/";
  } catch {
    return "/";
  }
}

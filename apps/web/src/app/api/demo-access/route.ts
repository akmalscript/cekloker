import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE_NAME, DEMO_KEY, isValidDemoKey } from "@/lib/demo-access";

/** Memeriksa kode akses demo di server dan memasang cookie HttpOnly bila benar. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { key?: unknown } | null;
  const key = typeof body?.key === "string" ? body.key : "";

  if (!isValidDemoKey(key)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_COOKIE_NAME, DEMO_KEY, {
    path: "/",
    maxAge: 30 * 24 * 60 * 60, // 30 hari
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

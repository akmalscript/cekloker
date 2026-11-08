import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { AUTH_ORIGIN_COOKIE, resolveAuthOrigin } from "@/lib/auth-origin";

export const { POST } = handlers;

export async function GET(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Auth.js validates the "iss" parameter before it reads "error", so a cancelled
  // Google consent can end on its "Server error" page. Handle cancel here.
  if (
    pathname === "/api/auth/callback/google" &&
    searchParams.get("error") === "access_denied"
  ) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: resolveAuthOrigin(request.cookies.get(AUTH_ORIGIN_COOKIE)?.value),
      },
    });
  }

  return handlers.GET(request);
}

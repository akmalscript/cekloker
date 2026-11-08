import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { nextUrl, method } = request;
  const demoKey = nextUrl.searchParams.get("demo_key");

  // Page links only. The code itself is checked (and rate limited) in /api/demo-access.
  if (
    demoKey === null ||
    nextUrl.pathname.startsWith("/api/") ||
    (method !== "GET" && method !== "HEAD")
  ) {
    return NextResponse.next();
  }

  const next = nextUrl.clone();
  next.searchParams.delete("demo_key");

  const target = nextUrl.clone();
  target.pathname = "/api/demo-access";
  target.search = new URLSearchParams({
    demo_key: demoKey,
    next: next.pathname + next.search,
  }).toString();

  return NextResponse.redirect(target, 303);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};

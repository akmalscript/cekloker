import { NextRequest, NextResponse } from "next/server";
import { checkGuestQuota } from "@/lib/rate-limit";
import { DEMO_COOKIE_NAME, isValidDemoToken } from "@/lib/demo-access";

export async function GET(request: NextRequest) {
  const isDemo = isValidDemoToken(request.cookies.get(DEMO_COOKIE_NAME)?.value);

  const guestId = request.cookies.get("ck_guest_session")?.value ?? "guest_default";
  const quota = checkGuestQuota(guestId);

  if (isDemo) {
    return NextResponse.json({
      ...quota,
      allowed: true,
      isDemo: true,
    });
  }

  return NextResponse.json(quota);
}

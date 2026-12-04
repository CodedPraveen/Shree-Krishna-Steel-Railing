import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeMobile } from "@/server/auth/mobile";
import { createOtp } from "@/server/auth/otp";
import { allowRateLimit } from "@/server/security/rate-limit";
import { UNKNOWN_MOBILE_MESSAGE } from "@/lib/auth-messages";
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  let mobile: string;
  try {
    mobile = normalizeMobile(body.mobile ?? "");
  } catch {
    return NextResponse.json(
      { message: UNKNOWN_MOBILE_MESSAGE },
      { status: 200 },
    );
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const allowed =
    allowRateLimit(`mobile:${mobile}`, 5, 15 * 60 * 1000) &&
    allowRateLimit(`ip:${ip}`, 20, 15 * 60 * 1000);
  if (!allowed)
    return NextResponse.json(
      { message: UNKNOWN_MOBILE_MESSAGE, code: "OTP_RATE_LIMITED" },
      { status: 429 },
    );
  const user = await prisma.user.findUnique({ where: { mobile } });
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (user?.status === "ACTIVE") {
    try {
      await createOtp(mobile);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Login unavailable" },
        { status: 503 },
      );
    }
  }
  return NextResponse.json({ message: UNKNOWN_MOBILE_MESSAGE });
}

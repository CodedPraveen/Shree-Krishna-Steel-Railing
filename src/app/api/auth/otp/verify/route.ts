import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeMobile } from "@/server/auth/mobile";
import { verifyOtp } from "@/server/auth/otp";
import { createSession } from "@/server/auth/session";
import { audit } from "@/server/audit";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  try {
    const mobile = normalizeMobile(body.mobile ?? "");
    const user = await prisma.user.findUnique({ where: { mobile } });
    const valid =
      user?.status === "ACTIVE" &&
      /^\d{6}$/.test(body.code ?? "") &&
      (await verifyOtp(mobile, body.code));
    if (!valid || !user) {
      await audit("FAILED_OTP", "Auth", undefined, user?.id);
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 401 },
      );
    }
    await createSession(user.id);
    await audit("LOGIN", "Session", undefined, user.id);
    return NextResponse.json({ role: user.role });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

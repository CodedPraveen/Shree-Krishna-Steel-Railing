import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeIndianMobile } from "@/server/auth/mobile";
import { applicationStatusMessage } from "@/server/partner-applications";

export async function GET(request: NextRequest) {
  try {
    const mobile = normalizeIndianMobile(
      request.nextUrl.searchParams.get("mobile") ?? "",
    );
    const application = await prisma.partnerApplication.findUnique({
      where: { mobile },
      select: { status: true },
    });
    return NextResponse.json({
      status: application
        ? applicationStatusMessage(application.status)
        : "Under review",
    });
  } catch {
    return NextResponse.json(
      { error: "Enter a valid 10-digit Indian mobile number" },
      { status: 400 },
    );
  }
}

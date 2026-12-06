import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { allowRateLimit } from "@/server/security/rate-limit";
import {
  applicationSchema,
  INTERNAL_DUPLICATE_MESSAGE,
} from "@/server/partner-applications";
import { scheduleWhatsApp } from "@/server/notifications/whatsapp";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!allowRateLimit(`partner-application:${ip}`, 3, 60 * 60 * 1000))
    return NextResponse.json(
      { error: "Too many applications. Please try again later." },
      { status: 429 },
    );
  try {
    const parsed = applicationSchema.parse(await request.json());
    const mobile = (await import("@/server/auth/mobile")).normalizeIndianMobile(
      parsed.mobile,
    );
    const [user, existing] = await Promise.all([
      prisma.user.findUnique({ where: { mobile: `+${mobile}` } }),
      prisma.partnerApplication.findUnique({ where: { mobile } }),
    ]);
    if (user || (existing && ["PENDING", "APPROVED"].includes(existing.status)))
      return NextResponse.json(
        { error: INTERNAL_DUPLICATE_MESSAGE },
        { status: 409 },
      );
    if (existing) {
      await prisma.partnerApplication.update({
        where: { id: existing.id },
        data: {
          ...parsed,
          mobile,
          status: "PENDING",
          kycStatus: "PENDING",
          rejectionReason: null,
          verificationNotes: null,
          reviewedById: null,
          reviewedAt: null,
        },
      });
    } else {
      await prisma.partnerApplication.create({
        data: { ...parsed, mobile },
      });
    }
    scheduleWhatsApp((n) =>
      n.sendToOwner("newApplication", { ...parsed, mobile }),
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return NextResponse.json(
        { error: INTERNAL_DUPLICATE_MESSAGE },
        { status: 409 },
      );
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid application" },
      { status: 400 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { scheduleWhatsApp } from "@/server/notifications/whatsapp";
import { PartnerApplicationStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { approveApplication } from "@/server/partner-applications";
import { audit } from "@/server/audit";

const reviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  verificationNotes: z.string().trim().max(2000).optional(),
  rejectionReason: z.string().trim().min(2).max(500).optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const application = await prisma.partnerApplication.findUnique({
      where: { id: (await params).id },
    });
    if (!application)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ application });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      { error: status === 401 ? "Unauthenticated" : "Forbidden" },
      { status },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const id = (await params).id;
    const data = reviewSchema.parse(await request.json());
    const application = await prisma.partnerApplication.findUnique({
      where: { id },
    });
    if (!application)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (application.status !== PartnerApplicationStatus.PENDING)
      return NextResponse.json(
        { error: "Application already reviewed" },
        { status: 409 },
      );
    if (data.action === "approve") {
      const user = await approveApplication(
        id,
        actor.id,
        data.verificationNotes ?? "",
      );
      scheduleWhatsApp((n) =>
        n.sendToPartner(user.mobile, "applicationApproved", {
          siteUrl: process.env.PUBLIC_SITE_URL ?? request.nextUrl.origin,
        }),
      );
      return NextResponse.json({
        ok: true,
        status: "APPROVED",
        user: { id: user.id, name: user.name, mobile: user.mobile },
      });
    }
    if (!data.rejectionReason)
      return NextResponse.json(
        { error: "Rejection reason is required" },
        { status: 400 },
      );
    const updated = await prisma.partnerApplication.update({
      where: { id },
      data: {
        status: PartnerApplicationStatus.REJECTED,
        rejectionReason: data.rejectionReason,
        verificationNotes: data.verificationNotes || null,
        reviewedById: actor.id,
        reviewedAt: new Date(),
      },
    });
    await audit(
      "PARTNER_APPLICATION_REJECTED",
      "PartnerApplication",
      id,
      actor.id,
      { status: application.status },
      { status: updated.status },
    );
    return NextResponse.json({ ok: true, status: "REJECTED" });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Unauthenticated"
            : status === 403
              ? "Forbidden"
              : error instanceof Error
                ? error.message
                : "Invalid review",
      },
      { status: status === 401 || status === 403 ? status : 400 },
    );
  }
}

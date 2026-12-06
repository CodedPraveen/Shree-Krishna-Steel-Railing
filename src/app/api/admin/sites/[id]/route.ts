import { NextRequest, NextResponse } from "next/server";
import { scheduleWhatsApp } from "@/server/notifications/whatsapp";
import { Role, SiteStatus } from "@prisma/client";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { reviewSite, updateOwnerNotes } from "@/server/core-flow";
import { prisma } from "@/lib/prisma";
export async function GET(
  _r: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const site = await prisma.site.findUnique({
      where: { id: (await params).id },
      include: {
        partner: { select: { id: true, name: true, mobile: true } },
        statusHistory: { orderBy: { at: "asc" } },
        payment: true,
        bonus: true,
      },
    });
    if (!site)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ site });
  } catch (e) {
    const s = authorizationStatus(e);
    return NextResponse.json(
      { error: s === 401 ? "Unauthenticated" : "Forbidden" },
      { status: s },
    );
  }
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const body = await request.json();
    const id = (await params).id;
    const result =
      body.action === "notes"
        ? await updateOwnerNotes(actor, id, body.notes)
        : await reviewSite(actor, id, body.action as SiteStatus, body.reason);
    const templates = {
      APPROVED: "siteApproved",
      REJECTED: "siteRejected",
      COMPLETED: "siteCompleted",
    } as const;
    const template = templates[body.action as keyof typeof templates];
    const partnerId = result.partnerId;
    if (template && partnerId)
      scheduleWhatsApp(async (n) => {
        const partner = await prisma.user.findUnique({
          where: { id: partnerId },
          select: { mobile: true },
        });
        if (partner)
          await n.sendToPartner(partner.mobile, template, {
            customerName: result.customerName,
          });
      });
    return NextResponse.json({ result });
  } catch (e) {
    const s = authorizationStatus(e);
    return NextResponse.json(
      {
        error:
          s === 401
            ? "UNAUTHENTICATED"
            : s === 403
              ? "FORBIDDEN"
              : e instanceof Error
                ? e.message
                : "Invalid request",
      },
      { status: s === 401 || s === 403 ? s : 400 },
    );
  }
}

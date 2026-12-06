import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";

function failure(error: unknown) {
  return NextResponse.json(
    { error: "NOTIFICATION_REQUEST_FAILED" },
    { status: authorizationStatus(error) },
  );
}

export async function GET(request: NextRequest) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const status =
      request.nextUrl.searchParams.get("status") === "SENT"
        ? "SENT"
        : "PENDING";
    const pendingCount = await prisma.notification.count({
      where: { status: "PENDING" },
    });
    if (request.nextUrl.searchParams.has("count"))
      return NextResponse.json({ pendingCount });
    const notifications = await prisma.notification.findMany({
      where: { status },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        recipientMobile: true,
        template: true,
        waLink: true,
        status: true,
      },
    });
    return NextResponse.json({ notifications, pendingCount });
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const parsed = z
      .object({ id: z.string().min(1).max(100) })
      .safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      return NextResponse.json({ error: "VALIDATION_ERROR" }, { status: 400 });
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.notification.updateMany({
        where: { id: parsed.data.id, status: "PENDING", waLink: { not: null } },
        data: { status: "SENT", sentById: actor.id, sentAt: new Date() },
      });
      if (updated.count)
        await tx.auditLog.create({
          data: {
            action: "NOTIFICATION_SENT",
            entity: "Notification",
            entityId: parsed.data.id,
            actorId: actor.id,
            oldValue: { status: "PENDING" },
            newValue: { status: "SENT" },
          },
        });
      return updated;
    });
    return NextResponse.json(
      { ok: result.count === 1 },
      { status: result.count === 1 ? 200 : 409 },
    );
  } catch (error) {
    return failure(error);
  }
}

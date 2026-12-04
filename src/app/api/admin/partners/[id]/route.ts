import { NextRequest, NextResponse } from "next/server";
import { Role, UserStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { setPartnerStatus, setPartnerTrusted } from "@/server/partners";
const updateSchema = z.object({
  name: z.string().trim().min(2),
  address: z.string().trim().optional(),
});
const responseError = (error: unknown) => {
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
              : "Invalid request",
    },
    { status: status === 401 || status === 403 ? status : 400 },
  );
};
export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const { id } = await params;
    const partner = await prisma.user.findFirstOrThrow({
      where: { id, role: Role.PARTNER },
      select: {
        id: true,
        name: true,
        mobile: true,
        address: true,
        status: true,
        isTrusted: true,
      },
    });
    return NextResponse.json({ partner });
  } catch (error) {
    return responseError(error);
  }
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const { id } = await params;
    const data = updateSchema.parse(await request.json());
    const partner = await prisma.user.findFirstOrThrow({
      where: { id, role: Role.PARTNER },
    });
    const updated = await prisma.user.update({ where: { id }, data });
    if (partner.name !== updated.name || partner.address !== updated.address)
      await prisma.auditLog.create({
        data: {
          action: "PARTNER_UPDATED",
          entity: "User",
          entityId: id,
          actorId: actor.id,
          oldValue: { name: partner.name, address: partner.address },
          newValue: { name: updated.name, address: updated.address },
        },
      });
    return NextResponse.json({ partner: updated });
  } catch (error) {
    return responseError(error);
  }
}
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const { id } = await params;
    const body = await request.json();
    if (typeof body.isTrusted === "boolean")
      return NextResponse.json({
        partner: await setPartnerTrusted(actor, id, body.isTrusted),
      });
    if (
      body.status === UserStatus.ACTIVE ||
      body.status === UserStatus.DISABLED
    )
      return NextResponse.json({
        partner: await setPartnerStatus(actor, id, body.status),
      });
    return NextResponse.json(
      { error: "Invalid partner action" },
      { status: 400 },
    );
  } catch (error) {
    return responseError(error);
  }
}

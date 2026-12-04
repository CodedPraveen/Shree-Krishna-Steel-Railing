import { NextResponse } from "next/server";
import { Role, UserStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { audit } from "@/server/audit";
export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const { id } = await params;
    const target = await prisma.user.findUniqueOrThrow({ where: { id } });
    if (actor.role === Role.ADMIN && target.role !== Role.PARTNER)
      return NextResponse.json(
        { error: "Admins can disable partners only" },
        { status: 403 },
      );
    const user = await prisma.user.update({
      where: { id },
      data: { status: UserStatus.DISABLED },
    });
    await audit(
      "USER_DISABLED",
      "User",
      id,
      actor.id,
      { status: target.status },
      { status: user.status },
    );
    return NextResponse.json({ user });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Unauthenticated"
            : status === 403
              ? "Forbidden"
              : "Not found",
      },
      { status: status === 401 || status === 403 ? status : 404 },
    );
  }
}

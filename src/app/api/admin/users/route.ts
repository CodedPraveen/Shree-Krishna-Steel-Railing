import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { normalizeMobile } from "@/server/auth/mobile";
import { audit } from "@/server/audit";

const schema = z.object({
  name: z.string().trim().min(2),
  mobile: z.string(),
  address: z.string().trim().optional(),
  role: z.enum(["ADMIN", "PARTNER"]),
});
export async function GET() {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    return NextResponse.json({
      users: await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          mobile: true,
          address: true,
          role: true,
          status: true,
        },
      }),
    });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      { error: status === 401 ? "Unauthenticated" : "Forbidden" },
      { status },
    );
  }
}
export async function POST(request: NextRequest) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const data = schema.parse(await request.json());
    if (actor.role === Role.ADMIN && data.role !== "PARTNER")
      return NextResponse.json(
        { error: "Admins can create partners only" },
        { status: 403 },
      );
    const user = await prisma.user.create({
      data: {
        ...data,
        mobile: normalizeMobile(data.mobile),
        role: data.role as Role,
      },
    });
    await audit("USER_CREATED", "User", user.id, actor.id, undefined, {
      role: user.role,
      mobile: user.mobile,
    });
    return NextResponse.json({ user }, { status: 201 });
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
                : "Invalid request",
      },
      { status: status === 401 || status === 403 ? status : 400 },
    );
  }
}

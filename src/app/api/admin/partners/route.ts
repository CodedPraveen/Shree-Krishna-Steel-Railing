import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
export async function GET(request: NextRequest) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
    const partners = await prisma.user.findMany({
      where: {
        role: Role.PARTNER,
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { mobile: { contains: query } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        mobile: true,
        address: true,
        status: true,
        isTrusted: true,
      },
    });
    return NextResponse.json({ partners });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      { error: status === 401 ? "Unauthenticated" : "Forbidden" },
      { status },
    );
  }
}

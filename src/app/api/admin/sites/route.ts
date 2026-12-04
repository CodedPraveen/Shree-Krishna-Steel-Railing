import { NextRequest, NextResponse } from "next/server";
import { Role, SiteSource, SiteStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
export async function GET(request: NextRequest) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const q = request.nextUrl.searchParams.get("q")?.trim();
    const status = request.nextUrl.searchParams.get(
      "status",
    ) as SiteStatus | null;
    const source = request.nextUrl.searchParams.get(
      "source",
    ) as SiteSource | null;
    const partnerId = request.nextUrl.searchParams.get("partnerId");
    const sites = await prisma.site.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(source ? { source } : {}),
        ...(partnerId ? { partnerId } : {}),
        ...(q
          ? {
              OR: [
                { customerName: { contains: q, mode: "insensitive" } },
                { customerMobile: { contains: q } },
                { partner: { name: { contains: q, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        partner: { select: { id: true, name: true, mobile: true } },
        payment: true,
        bonus: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ sites });
  } catch (e) {
    const s = authorizationStatus(e);
    return NextResponse.json(
      { error: s === 401 ? "Unauthenticated" : "Forbidden" },
      { status: s },
    );
  }
}

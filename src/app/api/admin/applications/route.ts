import { NextRequest, NextResponse } from "next/server";
import { PartnerApplicationStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";

export async function GET(request: NextRequest) {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const status = request.nextUrl.searchParams.get(
      "status",
    ) as PartnerApplicationStatus | null;
    const applications = await prisma.partnerApplication.findMany({
      where:
        status && Object.values(PartnerApplicationStatus).includes(status)
          ? { status }
          : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        mobile: true,
        heardFrom: true,
        status: true,
        kycStatus: true,
        createdAt: true,
        reviewedAt: true,
      },
    });
    return NextResponse.json({ applications });
  } catch (error) {
    const httpStatus = authorizationStatus(error);
    return NextResponse.json(
      { error: httpStatus === 401 ? "Unauthenticated" : "Forbidden" },
      { status: httpStatus },
    );
  }
}

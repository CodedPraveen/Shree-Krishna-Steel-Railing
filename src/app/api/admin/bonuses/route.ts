import { NextRequest, NextResponse } from "next/server";
import { Role, BonusStatus } from "@prisma/client";
import { requireRole, authorizationStatus } from "@/server/auth/authorization";
import { prisma } from "@/lib/prisma";
import { csvCell } from "@/lib/csv";
export async function GET(r: NextRequest) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const status = r.nextUrl.searchParams.get("status") as BonusStatus | null;
    const csv = r.nextUrl.searchParams.get("format") === "csv";
    if (csv && actor.role !== Role.OWNER)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const bonuses = await prisma.bonus.findMany({
      where: status ? { status } : undefined,
      include: {
        site: { select: { customerName: true, customerMobile: true } },
        partner: { select: { name: true, mobile: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    if (csv) {
      const lines = [
        "customer,mobile,partner,amount,status,paidAt",
        ...bonuses.map((b) =>
          [
            b.site.customerName,
            b.site.customerMobile,
            b.partner.name,
            b.amount ?? "",
            b.status,
            b.paidAt?.toISOString() ?? "",
          ]
            .map(csvCell)
            .join(","),
        ),
      ];
      return new Response(lines.join("\n"), {
        headers: {
          "content-type": "text/csv",
          "content-disposition": "attachment; filename=bonus-ledger.csv",
        },
      });
    }
    return NextResponse.json({
      bonuses,
      totals: {
        onHold: bonuses
          .filter((b) => b.status === BonusStatus.ON_HOLD)
          .reduce((n, b) => n + (b.amount ?? 0), 0),
        approved: bonuses
          .filter((b) => b.status === BonusStatus.APPROVED)
          .reduce((n, b) => n + (b.amount ?? 0), 0),
        paid: bonuses
          .filter((b) => b.status === BonusStatus.PAID)
          .reduce((n, b) => n + (b.amount ?? 0), 0),
      },
    });
  } catch (e) {
    const s = authorizationStatus(e);
    return NextResponse.json(
      { error: s === 401 ? "Unauthenticated" : "Forbidden" },
      { status: s },
    );
  }
}

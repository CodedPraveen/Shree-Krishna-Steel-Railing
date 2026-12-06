import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { scheduleWhatsApp } from "@/server/notifications/whatsapp";
import { requireRole, authorizationStatus } from "@/server/auth/authorization";
import { recordPayment } from "@/server/core-flow";
export async function POST(
  r: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const a = await requireRole([Role.OWNER, Role.ADMIN]);
    return NextResponse.json(
      {
        payment: await recordPayment(
          a,
          (await params).id,
          await r.json(),
          scheduleWhatsApp,
        ),
      },
      { status: 201 },
    );
  } catch (e) {
    const s = authorizationStatus(e);
    const m = e instanceof Error ? e.message : "Invalid request";
    return NextResponse.json(
      { error: s === 401 ? "UNAUTHENTICATED" : s === 403 ? "FORBIDDEN" : m },
      {
        status:
          s === 401 || s === 403
            ? s
            : m === "CONFLICT"
              ? 409
              : m === "RATE_LIMITED"
                ? 429
                : 400,
      },
    );
  }
}

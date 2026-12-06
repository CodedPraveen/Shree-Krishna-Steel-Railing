import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { scheduleWhatsApp } from "@/server/notifications/whatsapp";
import { requireRole, authorizationStatus } from "@/server/auth/authorization";
import {
  setBonusAmount,
  approveBonus,
  payBonus,
  voidBonus,
} from "@/server/core-flow";
export async function PATCH(
  r: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const a = await requireRole([Role.OWNER, Role.ADMIN]);
    const b = await r.json();
    return NextResponse.json({
      bonus: await setBonusAmount(a, (await params).id, b),
    });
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
export async function POST(
  r: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const a = await requireRole([Role.OWNER, Role.ADMIN]);
    const id = (await params).id;
    const b = await r.json();
    const result =
      b.action === "pay"
        ? await payBonus(a, id, b, scheduleWhatsApp)
        : b.action === "void"
          ? await voidBonus(a, id, b.reason)
          : await approveBonus(a, id, scheduleWhatsApp);
    return NextResponse.json({ result });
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

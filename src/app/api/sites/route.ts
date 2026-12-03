import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { createSite, listSitesForUser } from "@/server/sites";

export async function GET() {
  try {
    const user = await requireRole([Role.OWNER, Role.ADMIN, Role.PARTNER]);
    return NextResponse.json({ sites: await listSitesForUser(user) });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json({ error: status === 401 ? "Unauthenticated" : "Forbidden" }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole([Role.OWNER, Role.ADMIN, Role.PARTNER]);
    const site = await createSite(user, await request.json());
    return NextResponse.json({ site }, { status: 201 });
  } catch (error) {
    const status = authorizationStatus(error);
    const message = error instanceof Error ? error.message : "Invalid request";
    const code = status === 401 ? "UNAUTHENTICATED" : status === 403 ? "FORBIDDEN" : message;
    return NextResponse.json({ error: code }, { status: status === 401 || status === 403 ? status : message === "DUPLICATE_CUSTOMER_MOBILE" ? 409 : message === "SITE_RATE_LIMITED" ? 429 : 400 });
  }
}

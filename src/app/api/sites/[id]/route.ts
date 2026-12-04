import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { getSiteForUser } from "@/server/sites";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireRole([Role.OWNER, Role.ADMIN, Role.PARTNER]);
    const site = await getSiteForUser((await params).id, user);
    if (!site)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ site });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      { error: status === 401 ? "Unauthenticated" : "Forbidden" },
      { status },
    );
  }
}

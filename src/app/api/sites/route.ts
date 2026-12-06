import { NextRequest, NextResponse } from "next/server";
import { scheduleWhatsApp } from "@/server/notifications/whatsapp";
import { Role } from "@prisma/client";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { createSite, listSitesForUser } from "@/server/sites";
import { ZodError } from "zod";

export async function GET() {
  try {
    const user = await requireRole([Role.OWNER, Role.ADMIN, Role.PARTNER]);
    return NextResponse.json({ sites: await listSitesForUser(user) });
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
    const user = await requireRole([Role.OWNER, Role.ADMIN, Role.PARTNER]);
    const site = await createSite(user, await request.json());
    if (user.role === Role.PARTNER)
      scheduleWhatsApp((n) =>
        n.sendToOwner("newSite", {
          customerName: site.customerName,
          customerMobile: site.customerMobile,
          address: site.address,
          workType: site.workType,
          partnerName: user.name,
          partnerMobile: user.mobile,
        }),
      );
    return NextResponse.json({ site }, { status: 200 });
  } catch (error) {
    const authStatus = authorizationStatus(error);
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    if (authStatus === 401 || authStatus === 403)
      return NextResponse.json(
        { error: authStatus === 401 ? "UNAUTHENTICATED" : "FORBIDDEN" },
        { status: authStatus },
      );
    if (message === "DUPLICATE_CUSTOMER_MOBILE")
      return NextResponse.json({ error: message }, { status: 409 });
    if (message === "SITE_RATE_LIMITED")
      return NextResponse.json({ error: message }, { status: 429 });
    if (message === "INVALID_CUSTOMER_MOBILE")
      return NextResponse.json(
        {
          code: message,
          field: "customerMobile",
          message: "Enter a valid 10-digit mobile number",
        },
        { status: 400 },
      );
    if (error instanceof ZodError) {
      const issue = error.issues[0];
      const field = String(issue.path[0] ?? "form");
      return NextResponse.json(
        { code: "VALIDATION_ERROR", field, message: issue.message },
        { status: 400 },
      );
    }
    if (message === "VALIDATION_ERROR")
      return NextResponse.json(
        { code: message, field: "form", message: "Please check the form" },
        { status: 400 },
      );
    console.error("site creation failed", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

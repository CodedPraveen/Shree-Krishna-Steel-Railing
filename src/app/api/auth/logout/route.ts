import { NextResponse } from "next/server";
import { audit } from "@/server/audit";
import { destroySession } from "@/server/auth/session";
import { getCurrentUser } from "@/server/auth/session";
export async function POST() {
  const user = await getCurrentUser();
  await destroySession();
  if (user) await audit("LOGOUT", "Session", undefined, user.id);
  return NextResponse.json({ ok: true });
}

import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";
export function ensureRole(role: Role, roles: Role | Role[]) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!allowed.includes(role)) throw new Error("FORBIDDEN");
}

export async function requireRole(roles: Role | Role[]) {
  const user = await getCurrentUser();
  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!user) throw new Error("UNAUTHENTICATED");
  ensureRole(user.role, allowed);
  return user;
}

export async function requireAdminPage() {
  const user = await getCurrentUser();
  const destination = adminPageDestination(user);
  if (destination) redirect(destination);
  if (!user) redirect("/login");
  return user;
}

export function authorizationStatus(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHENTICATED") return 401;
  if (error instanceof Error && error.message === "FORBIDDEN") return 403;
  return 500;
}
export function adminPageDestination(
  user: { role: Role; status: string } | null,
) {
  if (!user || user.status !== "ACTIVE") return "/login";
  if (user.role === Role.PARTNER) return "/partner";
  return null;
}

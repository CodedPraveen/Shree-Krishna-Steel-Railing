import { Role } from "@prisma/client";
import { getCurrentUser } from "./session";
export function ensureRole(role: Role, roles: Role | Role[]) { const allowed = Array.isArray(roles) ? roles : [roles]; if (!allowed.includes(role)) throw new Error("FORBIDDEN"); }

export async function requireRole(roles: Role | Role[]) {
  const user = await getCurrentUser();
  const allowed = Array.isArray(roles) ? roles : [roles];
  if (!user) throw new Error("UNAUTHENTICATED");
  ensureRole(user.role, allowed);
  return user;
}

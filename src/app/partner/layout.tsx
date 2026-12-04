import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/authorization";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
export default async function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(Role.PARTNER);
  return (
    <AuthenticatedShell role={user.role} name={user.name}>
      {children}
    </AuthenticatedShell>
  );
}

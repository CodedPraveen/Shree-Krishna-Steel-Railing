import { requireAdminPage } from "@/server/auth/authorization";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminPage();
  return (
    <AuthenticatedShell role={user.role} name={user.name}>
      {children}
    </AuthenticatedShell>
  );
}

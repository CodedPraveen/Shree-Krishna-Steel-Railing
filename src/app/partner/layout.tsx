import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/authorization";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { HelpBubble } from "@/components/HelpBubble";
import { homeContent, whatsappLink } from "@/content/home";
export default async function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(Role.PARTNER);
  return (
    <AuthenticatedShell role={user.role} name={user.name}>
      <div className="pb-24">{children}</div>
      <HelpBubble whatsappHref={whatsappLink(homeContent.contact.whatsapp)} />
    </AuthenticatedShell>
  );
}

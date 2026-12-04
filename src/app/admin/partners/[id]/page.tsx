import { requireAdminPage } from "@/server/auth/authorization";
import PartnerDetailClient from "./PartnerDetailClient";
export default async function PartnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  return <PartnerDetailClient params={params} />;
}

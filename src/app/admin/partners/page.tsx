import { requireAdminPage } from "@/server/auth/authorization";
import PartnersClient from "./PartnersClient";
export default async function PartnersPage() {
  await requireAdminPage();
  return <PartnersClient />;
}

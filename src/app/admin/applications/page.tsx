import { requireAdminPage } from "@/server/auth/authorization";
import ApplicationsClient from "./ApplicationsClient";
export default async function ApplicationsPage() {
  await requireAdminPage();
  return <ApplicationsClient />;
}

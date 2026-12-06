import { requireAdminPage } from "@/server/auth/authorization";
import Notifications from "./Notifications";

export default async function NotificationsPage() {
  await requireAdminPage();
  return <Notifications />;
}

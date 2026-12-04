import { requireAdminPage } from "@/server/auth/authorization";
import UsersClient from "./UsersClient";
export default async function UsersPage() {
  await requireAdminPage();
  return <UsersClient />;
}

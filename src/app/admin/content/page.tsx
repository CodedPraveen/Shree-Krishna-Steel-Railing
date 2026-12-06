import { requireAdminPage } from "@/server/auth/authorization";
import ContentManager from "./ContentManager";

export default async function ContentPage() {
  await requireAdminPage();
  return <ContentManager />;
}

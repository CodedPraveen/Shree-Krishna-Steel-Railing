import { requireAdminPage } from "@/server/auth/authorization";
import { AdminSitesFilters } from "./AdminSitesFilters";
export default async function AdminSitesPage() {
  await requireAdminPage();
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="font-heading text-4xl font-semibold">Site review</h1>
      <AdminSitesFilters />
    </main>
  );
}

import { requireAdminPage } from "@/server/auth/authorization";
import { BonusFilters } from "./BonusFilters";
export default async function AdminBonusesPage() {
  await requireAdminPage();
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="font-heading text-4xl font-semibold">Bonus ledger</h1>
      <BonusFilters />
    </main>
  );
}

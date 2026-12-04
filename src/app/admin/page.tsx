import Link from "next/link";
import { requireAdminPage } from "@/server/auth/authorization";
import { t } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { SiteStatus, BonusStatus } from "@prisma/client";
export default async function AdminPage() {
  const user = await requireAdminPage();
  const [
    newCount,
    approvedCount,
    completedCount,
    awaitingApproval,
    awaitingPayout,
  ] = await Promise.all([
    prisma.site.count({ where: { status: SiteStatus.NEW } }),
    prisma.site.count({ where: { status: SiteStatus.APPROVED } }),
    prisma.site.count({
      where: { status: SiteStatus.COMPLETED, payment: null },
    }),
    prisma.bonus.count({ where: { status: BonusStatus.ON_HOLD } }),
    prisma.bonus.count({ where: { status: BonusStatus.APPROVED } }),
  ]);
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        {t("adminLabel")}
      </p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">
        {t("dashboard")}
      </h1>
      <p className="mt-3 text-secondary">
        {t("dashboardWelcome")}, {user.name}.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["New requests", newCount],
          ["Approved", approvedCount],
          ["Awaiting payment", completedCount],
          ["Bonuses on hold", awaitingApproval],
          ["Bonuses awaiting payout", awaitingPayout],
        ].map(([label, count]) => (
          <div key={label as string} className="rounded-xl bg-card p-4">
            <p className="text-sm text-secondary">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{count}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/admin/sites"
          className="rounded-xl bg-accent px-5 py-3 font-semibold text-white"
        >
          Site review
        </Link>
        <Link
          href="/admin/sites/new"
          className="rounded-xl border border-border bg-card px-5 py-3 font-semibold"
        >
          {t("addSite")}
        </Link>
        <Link
          href="/admin/bonuses"
          className="rounded-xl border border-border bg-card px-5 py-3 font-semibold"
        >
          Bonus ledger
        </Link>
      </div>
    </main>
  );
}

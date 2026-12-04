import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/authorization";
import { prisma } from "@/lib/prisma";
import { SiteForm } from "@/components/SiteForm";
import { SiteList } from "@/components/SiteList";
import { t } from "@/lib/i18n";
export default async function PartnerPage() {
  const user = await requireRole(Role.PARTNER).catch(() => null);
  if (!user) redirect("/login");
  const sites = await prisma.site.findMany({
    where: { partnerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { payment: true, bonus: true },
  });
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        SteelRail
      </p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">
        {t("dashboard")}
      </h1>
      <p className="mt-3 text-secondary">
        {t("dashboardWelcome")}, {user.name}.
      </p>
      <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 className="mb-4 font-heading text-2xl font-semibold">
            {t("newSite")}
          </h2>
          <SiteForm />
        </div>
        <div>
          <h2 className="mb-4 font-heading text-2xl font-semibold">
            {t("mySites")}
          </h2>
          <SiteList sites={sites} />
        </div>
      </section>
    </main>
  );
}

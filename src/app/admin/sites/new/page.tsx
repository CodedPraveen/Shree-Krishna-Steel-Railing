import { Role } from "@prisma/client";
import { requireAdminPage } from "@/server/auth/authorization";
import { prisma } from "@/lib/prisma";
import { SiteForm } from "@/components/SiteForm";
import { t } from "@/lib/i18n";
export default async function AdminNewSitePage() {
  await requireAdminPage();
  const partners = await prisma.user.findMany({
    where: { role: Role.PARTNER, status: "ACTIVE" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, mobile: true },
  });
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        {t("adminLabel")}
      </p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">
        {t("addSite")}
      </h1>
      <p className="mt-3 text-secondary">{t("addSiteIntro")}</p>
      <div className="mt-8">
        <SiteForm admin partners={partners} />
      </div>
    </main>
  );
}

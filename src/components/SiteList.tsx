import { SiteStatus } from "@prisma/client";
import { t } from "@/lib/i18n";
import { siteStatusLabel } from "@/server/sites";

export function SiteList({
  sites,
  admin = false,
}: {
  sites: {
    id: string;
    customerName: string;
    customerMobile: string;
    address: string;
    approxLength: string;
    workType: string;
    status: SiteStatus;
    selfReferral?: boolean;
    createdAt: Date;
    partnerId: string | null;
    payment?: { id: string } | null;
    bonus?: {
      amount: number | null;
      status: string;
      holdUntil: Date | null;
    } | null;
  }[];
  admin?: boolean;
}) {
  if (!sites.length)
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-secondary">
        {t("noSites")}
      </div>
    );
  return (
    <div className="grid gap-3">
      {sites.map((site) => (
        <article
          key={site.id}
          className="rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-heading text-xl font-semibold">
                {site.customerName}
              </h3>
              <p className="mt-1 text-sm text-secondary">
                {site.workType} · {site.approxLength}
              </p>
            </div>
            <span className="rounded-full bg-ground px-3 py-1 text-right text-xs font-semibold">
              {siteStatusLabel(site.status)}
            </span>
          </div>
          <p className="mt-3 text-sm text-secondary">{site.address}</p>
          {site.payment && (
            <p className="mt-3 text-sm font-semibold">Customer paid</p>
          )}
          {site.bonus && (
            <p className="mt-1 text-sm text-secondary">
              {site.bonus.status === "ON_HOLD"
                ? `Bonus: Rs ${site.bonus.amount ?? "—"} on hold until ${site.bonus.holdUntil ? new Date(site.bonus.holdUntil).toLocaleDateString() : "—"}`
                : site.bonus.status === "APPROVED"
                  ? `Bonus: Rs ${site.bonus.amount ?? "—"} approved`
                  : site.bonus.status === "PAID"
                    ? `Bonus: Rs ${site.bonus.amount ?? "—"} paid`
                    : "Bonus to be decided"}
            </p>
          )}
          {admin && site.selfReferral && (
            <p className="mt-3 text-xs font-semibold text-accent">
              {t("selfReferral")}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}

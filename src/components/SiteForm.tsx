"use client";

import { FormEvent, useState } from "react";
import { SiteSource } from "@prisma/client";
import { t } from "@/lib/i18n";

type Props = { admin?: boolean; partners?: { id: string; name: string; mobile: string }[] };
export function SiteForm({ admin = false, partners = [] }: Props) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(""); setError("");
    const form = new FormData(event.currentTarget);
    const body: Record<string, string | null> = Object.fromEntries(form.entries()) as Record<string, string | null>;
    if (!body.notes) delete body.notes;
    if (!body.partnerId) body.partnerId = null;
    const response = await fetch("/api/sites", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json();
    if (!response.ok) { setError(result.error === "DUPLICATE_CUSTOMER_MOBILE" ? t("duplicateCustomerMobile") : result.error === "INVALID_CUSTOMER_MOBILE" ? t("invalidCustomerMobile") : result.error === "SITE_RATE_LIMITED" ? t("rateLimitedSite") : t("siteSubmissionError")); return; }
    event.currentTarget.reset(); setMessage(t("siteSubmitted"));
  }
  return <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
    {admin && <label className="grid gap-2 text-sm font-semibold">{t("partner")}<select name="partnerId" className="rounded-xl border border-border bg-white p-3 font-normal"><option value="">{t("choosePartner")}</option>{partners.map((partner) => <option key={partner.id} value={partner.id}>{partner.name} · {partner.mobile}</option>)}</select></label>}
    {admin && <label className="grid gap-2 text-sm font-semibold">{t("source")}<select name="source" defaultValue={SiteSource.PHONE} className="rounded-xl border border-border bg-white p-3 font-normal"><option value={SiteSource.PHONE}>{t("phone")}</option><option value={SiteSource.WHATSAPP}>{t("whatsappSource")}</option><option value={SiteSource.WALK_IN}>{t("walkIn")}</option></select></label>}
    <Field name="customerName" label={t("customerName")} required />
    <Field name="customerMobile" label={t("customerMobile")} required inputMode="tel" />
    <Field name="address" label={t("address")} required />
    <Field name="approxLength" label={t("approximateLength")} required placeholder="e.g. 18 feet" />
    <Field name="workType" label={t("typeOfWork")} required placeholder="e.g. staircase railing" />
    <label className="grid gap-2 text-sm font-semibold">{t("notesOptional")}<textarea name="notes" rows={3} className="rounded-xl border border-border bg-white p-3 font-normal" /></label>
    <button className="rounded-xl bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-dark" type="submit">{admin ? t("addSite") : t("submitSite")}</button>
    {message && <p role="status" className="text-sm text-green-700">{message}</p>}{error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </form>;
}
function Field({ name, label, required, placeholder, inputMode }: { name: string; label: string; required?: boolean; placeholder?: string; inputMode?: "tel" }) { return <label className="grid gap-2 text-sm font-semibold">{label}<input name={name} required={required} placeholder={placeholder} inputMode={inputMode} className="rounded-xl border border-border bg-white p-3 font-normal" /></label>; }

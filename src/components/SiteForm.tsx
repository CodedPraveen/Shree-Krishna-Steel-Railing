"use client";

import { FormEvent, useState } from "react";
import { SiteSource } from "@prisma/client";
import { t } from "@/lib/i18n";
import { WORK_TYPES } from "@/lib/site-options";
import { siteAttribution } from "@/lib/tracking/utm";
import { trackEvent } from "@/lib/tracking/meta";
import { trackGtagEvent } from "@/lib/tracking/google";

type Props = {
  admin?: boolean;
  partners?: { id: string; name: string; mobile: string }[];
};
export function SiteForm({ admin = false, partners = [] }: Props) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [workType, setWorkType] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    setMessage("");
    setError("");
    setFieldErrors({});
    const form = new FormData(event.currentTarget);
    const body: Record<string, string | null> = Object.fromEntries(
      form.entries(),
    ) as Record<string, string | null>;
    if (!body.notes) delete body.notes;
    if (!body.partnerId) body.partnerId = null;
    const response = await fetch("/api/sites", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...body, ...(!admin ? siteAttribution() : {}) }),
    });
    const result = await response.json();
    if (!response.ok) {
      if (result.field) setFieldErrors({ [result.field]: result.message });
      else
        setError(
          result.error === "DUPLICATE_CUSTOMER_MOBILE"
            ? t("duplicateCustomerMobile")
            : result.error === "SITE_RATE_LIMITED"
              ? t("rateLimitedSite")
              : t("siteSubmissionError"),
        );
      return;
    }
    if (!admin && response.status === 200) {
      trackEvent("Lead");
      trackGtagEvent("generate_lead");
    }
    element.reset();
    setMessage(t("siteSubmitted"));
  }
  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      {admin && (
        <label className="grid gap-2 text-sm font-semibold">
          {t("partner")}
          <select
            name="partnerId"
            className="rounded-xl border border-border bg-white p-3 font-normal"
          >
            <option value="">{t("choosePartner")}</option>
            {partners.map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.name} · {partner.mobile}
              </option>
            ))}
          </select>
        </label>
      )}
      {admin && (
        <label className="grid gap-2 text-sm font-semibold">
          {t("source")}
          <select
            name="source"
            defaultValue={SiteSource.PHONE}
            className="rounded-xl border border-border bg-white p-3 font-normal"
          >
            <option value={SiteSource.PHONE}>{t("phone")}</option>
            <option value={SiteSource.WHATSAPP}>{t("whatsappSource")}</option>
            <option value={SiteSource.WALK_IN}>{t("walkIn")}</option>
          </select>
        </label>
      )}
      <Field
        name="customerName"
        label={t("customerName")}
        required
        error={fieldErrors.customerName}
      />
      <Field
        name="customerMobile"
        label={t("customerMobile")}
        required
        inputMode="tel"
        error={fieldErrors.customerMobile}
      />
      <Field
        name="address"
        label={t("address")}
        required
        error={fieldErrors.address}
      />
      <Field
        name="approxLength"
        label={t("approximateLength")}
        required
        placeholder="e.g. 18 feet"
        error={fieldErrors.approxLength}
      />
      <label className="grid gap-2 text-sm font-semibold">
        {t("typeOfWork")}
        <select
          name="workType"
          required
          value={workType}
          onChange={(event) => setWorkType(event.target.value)}
          className="rounded-xl border border-border bg-white p-3 font-normal"
        >
          <option value="">Choose a type</option>
          {WORK_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {fieldErrors.workType && (
          <span className="text-sm font-normal text-red-700">
            {fieldErrors.workType}
          </span>
        )}
      </label>
      {workType === "Other" && (
        <Field
          name="otherWorkType"
          label="Other work details"
          error={fieldErrors.otherWorkType}
        />
      )}
      <label className="grid gap-2 text-sm font-semibold">
        {t("notesOptional")}
        <textarea
          name="notes"
          rows={3}
          className="rounded-xl border border-border bg-white p-3 font-normal"
        />
      </label>
      <button
        className="rounded-xl bg-accent px-5 py-3 font-semibold text-white hover:bg-accent-dark"
        type="submit"
      >
        {admin ? t("addSite") : t("submitSite")}
      </button>
      {message && (
        <p role="status" className="text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}
function Field({
  name,
  label,
  required,
  placeholder,
  inputMode,
  error,
}: {
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  inputMode?: "tel";
  error?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      <input
        name={name}
        required={required}
        placeholder={placeholder}
        inputMode={inputMode}
        className="rounded-xl border border-border bg-white p-3 font-normal"
      />
      {error && (
        <span className="text-sm font-normal text-red-700">{error}</span>
      )}
    </label>
  );
}

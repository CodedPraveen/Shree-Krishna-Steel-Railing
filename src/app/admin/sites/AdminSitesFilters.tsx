/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export function AdminSitesFilters() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [partnerId, setPartnerId] = useState("");
  const [partners, setPartners] = useState<any[]>([]);
  const [sites, setSites] = useState<any[]>([]);
  useEffect(() => {
    fetch("/api/admin/partners")
      .then((r) => r.json())
      .then((d) => setPartners(d.partners ?? []));
  }, []);
  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (status) p.set("status", status);
    if (source) p.set("source", source);
    if (partnerId) p.set("partnerId", partnerId);
    fetch(`/api/admin/sites?${p}`)
      .then((r) => r.json())
      .then((d) => setSites(d.sites ?? []));
  }, [q, status, source, partnerId]);
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <input
          aria-label="Search sites"
          placeholder="Search customer, mobile, partner"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="rounded-xl border border-border p-3"
        />
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-border p-3"
        >
          <option value="">All statuses</option>
          <option>NEW</option>
          <option>APPROVED</option>
          <option>REJECTED</option>
          <option>COMPLETED</option>
        </select>
        <select
          aria-label="Filter source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="rounded-xl border border-border p-3"
        >
          <option value="">All sources</option>
          <option>PARTNER_APP</option>
          <option>PHONE</option>
          <option>WHATSAPP</option>
          <option>WALK_IN</option>
        </select>
        <select
          aria-label="Filter partner"
          value={partnerId}
          onChange={(e) => setPartnerId(e.target.value)}
          className="rounded-xl border border-border p-3"
        >
          <option value="">All partners</option>
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-5 grid gap-3">
        {sites.map((site) => (
          <Link
            key={site.id}
            href={`/admin/sites/${site.id}`}
            className={`rounded-2xl border border-border bg-card p-5 ${site.status === "NEW" ? "ring-2 ring-accent" : ""}`}
          >
            <div className="flex justify-between">
              <span className="font-heading text-xl font-semibold">
                {site.customerName}
              </span>
              <span>{site.status}</span>
            </div>
            <p className="text-sm text-secondary">
              {site.customerMobile} · {site.partner?.name ?? "No partner"} ·{" "}
              {site.source}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}

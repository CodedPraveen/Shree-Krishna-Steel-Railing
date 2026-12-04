/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
export function BonusFilters() {
  const [status, setStatus] = useState("");
  const [partner, setPartner] = useState("");
  const [data, setData] = useState<any>({ bonuses: [], totals: {} });
  useEffect(() => {
    fetch(`/api/admin/bonuses${status ? `?status=${status}` : ""}`)
      .then((r) => r.json())
      .then(setData);
  }, [status]);
  const rows = (data.bonuses ?? []).filter(
    (b: any) =>
      !partner || b.partner.name.toLowerCase().includes(partner.toLowerCase()),
  );
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-3">
        <select
          aria-label="Filter bonus status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-border p-3"
        >
          <option value="">All statuses</option>
          <option>ON_HOLD</option>
          <option>APPROVED</option>
          <option>PAID</option>
        </select>
        <input
          aria-label="Filter bonus partner"
          placeholder="Partner name"
          value={partner}
          onChange={(e) => setPartner(e.target.value)}
          className="rounded-xl border border-border p-3"
        />
        <a
          className="rounded-xl border border-border px-4 py-3"
          href="/api/admin/bonuses?format=csv"
        >
          Export CSV
        </a>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-card p-4">
          On hold: ₹{data.totals?.onHold ?? 0}
        </div>
        <div className="rounded-xl bg-card p-4">
          Approved: ₹{data.totals?.approved ?? 0}
        </div>
        <div className="rounded-xl bg-card p-4">
          Paid: ₹{data.totals?.paid ?? 0}
        </div>
      </div>
      <div className="mt-8 grid gap-3">
        {rows.map((b: any) => (
          <div
            key={b.id}
            className="rounded-xl border border-border bg-card p-4"
          >
            {b.site.customerName} · {b.partner.name} · ₹
            {b.amount ?? "Amount needed"} · {b.status}
          </div>
        ))}
      </div>
    </>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { homeContent, phoneLink, whatsappLink } from "@/content/home";
type History = {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  at: string;
};
type Site = {
  id: string;
  customerName: string;
  customerMobile: string;
  address: string;
  workType: string;
  approxLength: string;
  source: string;
  sourceUtm?: string | null;
  status: string;
  selfReferral: boolean;
  internalOwnerNotes: string | null;
  partner: { name: string; mobile: string } | null;
  statusHistory: History[];
  payment: { id: string } | null;
  bonus: {
    amount: number | null;
    status: string;
    holdUntil: string | null;
  } | null;
};
export function SiteReviewClient({ site }: { site: Site }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState(site.internalOwnerNotes ?? "");
  const [amount, setAmount] = useState(site.bonus?.amount?.toString() ?? "");
  const [payment, setPayment] = useState({
    amount: "",
    receivedAt: new Date().toISOString().slice(0, 10),
    method: "CASH",
    note: "",
  });
  const [pay, setPay] = useState({ method: "UPI", reference: "" });
  async function request(
    url: string,
    body: Record<string, unknown>,
    method = "POST",
  ) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(url, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Could not save");
      setMessage("Saved");
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }
  const review = (action: string) =>
    request(`/api/admin/sites/${site.id}`, { action, reason }, "PATCH");
  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <h1 className="font-heading text-4xl font-semibold">
        {site.customerName}
      </h1>
      <p className="mt-2 text-secondary">
        {site.customerMobile} · {site.address}
      </p>
      <p className="mt-2">
        {site.workType} · {site.approxLength}
      </p>
      <dl className="mt-2 text-sm text-secondary">
        <dt className="font-semibold">Source</dt>
        <dd>{site.source}</dd>
        {site.sourceUtm && <dd className="break-all">{site.sourceUtm}</dd>}
      </dl>
      <p className="mt-3 font-semibold">
        Partner: {site.partner?.name ?? "No partner"}
      </p>
      {site.selfReferral && <p className="mt-2 text-accent">Self-referral</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          className="rounded-xl border border-border bg-card px-4 py-2"
          href={phoneLink(site.customerMobile)}
        >
          Call customer
        </a>
        <a
          className="rounded-xl border border-border bg-card px-4 py-2"
          href={whatsappLink(homeContent.contact.whatsapp)}
        >
          WhatsApp owner
        </a>
        <a
          className="rounded-xl border border-border bg-card px-4 py-2"
          href={whatsappLink(site.partner?.mobile ?? null)}
        >
          WhatsApp partner
        </a>
      </div>
      {site.status === "NEW" && (
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            disabled={busy}
            className="rounded-xl bg-accent px-4 py-2 text-white disabled:opacity-50"
            onClick={() => review("APPROVED")}
          >
            Approve
          </button>
          <input
            placeholder="Rejection reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="rounded-xl border border-border p-2"
          />
          <button
            disabled={busy}
            className="rounded-xl bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
            onClick={() => {
              if (!reason.trim()) return setMessage("Reason required");
              review("REJECTED");
            }}
          >
            Reject
          </button>
        </div>
      )}
      {site.status === "APPROVED" && (
        <button
          disabled={busy}
          className="mt-8 rounded-xl bg-accent px-4 py-2 text-white disabled:opacity-50"
          onClick={() => review("COMPLETED")}
        >
          Mark complete
        </button>
      )}
      {site.status === "COMPLETED" && !site.payment && (
        <section className="mt-8 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-2xl font-semibold">
            Record payment
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input
              type="number"
              min="1"
              placeholder="Amount in INR"
              value={payment.amount}
              onChange={(e) =>
                setPayment({ ...payment, amount: e.target.value })
              }
              className="rounded-xl border border-border p-3"
            />
            <input
              type="date"
              value={payment.receivedAt}
              onChange={(e) =>
                setPayment({ ...payment, receivedAt: e.target.value })
              }
              className="rounded-xl border border-border p-3"
            />
            <select
              value={payment.method}
              onChange={(e) =>
                setPayment({ ...payment, method: e.target.value })
              }
              className="rounded-xl border border-border p-3"
            >
              <option>CASH</option>
              <option>UPI</option>
              <option>BANK</option>
              <option>OTHER</option>
            </select>
            <input
              placeholder="Note"
              value={payment.note}
              onChange={(e) => setPayment({ ...payment, note: e.target.value })}
              className="rounded-xl border border-border p-3"
            />
          </div>
          <button
            disabled={busy}
            className="mt-3 rounded-xl bg-accent px-4 py-2 text-white disabled:opacity-50"
            onClick={() => {
              if (!Number(payment.amount))
                return setMessage("Enter a positive amount");
              request(`/api/admin/sites/${site.id}/payment`, {
                ...payment,
                amount: Number(payment.amount),
              });
            }}
          >
            Record payment
          </button>
        </section>
      )}
      {site.payment && (
        <section className="mt-8 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-2xl font-semibold">Bonus</h2>
          <p className="mt-2 text-secondary">
            Status: {site.bonus?.status ?? "NOT_DUE"}
            {site.bonus && site.bonus.amount == null && " · Amount needed"}
            {site.bonus?.holdUntil &&
              ` · Hold until ${new Date(site.bonus.holdUntil).toLocaleDateString()}`}
          </p>
          {site.bonus && site.bonus.status !== "PAID" && (
            <div className="mt-3 flex flex-wrap gap-3">
              <input
                type="number"
                min="1"
                placeholder="Bonus amount in INR"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="rounded-xl border border-border p-3"
              />
              <button
                disabled={busy}
                className="rounded-xl border border-border px-4 py-2 disabled:opacity-50"
                onClick={() => {
                  if (!Number(amount)) return setMessage("Set an amount first");
                  request(
                    `/api/admin/sites/${site.id}/bonus`,
                    { amount: Number(amount) },
                    "PATCH",
                  );
                }}
              >
                Set amount
              </button>
              {site.bonus.status === "ON_HOLD" && (
                <button
                  disabled={busy}
                  className="rounded-xl bg-accent px-4 py-2 text-white disabled:opacity-50"
                  onClick={() =>
                    confirm(
                      site.bonus?.holdUntil &&
                        new Date(site.bonus.holdUntil) > new Date()
                        ? "Approve early?"
                        : "Approve bonus?",
                    ) &&
                    request(`/api/admin/sites/${site.id}/bonus`, {}, "POST")
                  }
                >
                  {site.bonus.holdUntil &&
                  new Date(site.bonus.holdUntil) > new Date()
                    ? "Approve early"
                    : "Approve"}
                </button>
              )}
            </div>
          )}
        </section>
      )}
      {site.bonus?.status === "APPROVED" && (
        <section className="mt-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-heading text-xl font-semibold">
            Mark bonus paid
          </h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <select
              value={pay.method}
              onChange={(e) => setPay({ ...pay, method: e.target.value })}
              className="rounded-xl border border-border p-3"
            >
              <option>UPI</option>
              <option>CASH</option>
            </select>
            <input
              placeholder="Optional reference"
              value={pay.reference}
              onChange={(e) => setPay({ ...pay, reference: e.target.value })}
              className="rounded-xl border border-border p-3"
            />
            <button
              disabled={busy}
              className="rounded-xl bg-accent px-4 py-2 text-white disabled:opacity-50"
              onClick={() =>
                confirm("Mark this bonus paid?") &&
                request(`/api/admin/sites/${site.id}/bonus`, {
                  action: "pay",
                  method: pay.method,
                  reference: pay.reference,
                })
              }
            >
              Mark paid
            </button>
          </div>
        </section>
      )}
      {site.bonus &&
        site.bonus.status !== "PAID" &&
        site.bonus.status !== "VOID" && (
          <button
            disabled={busy}
            className="mt-3 rounded-xl border border-red-300 px-4 py-2 text-red-700 disabled:opacity-50"
            onClick={() => {
              const reason = window.prompt("Reason for voiding bonus");
              if (reason)
                request(`/api/admin/sites/${site.id}/bonus`, {
                  action: "void",
                  reason,
                });
            }}
          >
            Void bonus
          </button>
        )}
      <section className="mt-8">
        <h2 className="font-heading text-2xl font-semibold">
          Internal owner notes
        </h2>
        <textarea
          className="mt-3 w-full rounded-xl border border-border p-3"
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button
          disabled={busy}
          className="mt-3 rounded-xl border border-border px-4 py-2 disabled:opacity-50"
          onClick={() =>
            request(
              `/api/admin/sites/${site.id}`,
              { action: "notes", notes },
              "PATCH",
            )
          }
        >
          Save notes
        </button>
      </section>
      <section className="mt-8">
        <h2 className="font-heading text-2xl font-semibold">Status history</h2>
        {site.statusHistory.map((h) => (
          <p key={h.id} className="mt-2 text-sm text-secondary">
            {h.fromStatus ?? "NEW"} → {h.toStatus} ·{" "}
            {new Date(h.at).toLocaleString()}
          </p>
        ))}
      </section>
      {message && (
        <p className="mt-5" role="status">
          {message}
        </p>
      )}
    </main>
  );
}

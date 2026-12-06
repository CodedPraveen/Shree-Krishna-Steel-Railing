"use client";
import { useCallback, useEffect, useState } from "react";
type Summary = {
  id: string;
  name: string;
  mobile: string;
  heardFrom: string;
  status: string;
  kycStatus: string;
  createdAt: string;
};
type Detail = Summary & {
  address: string;
  verificationNotes: string | null;
  rejectionReason: string | null;
};
export default function ApplicationsClient() {
  const [status, setStatus] = useState("PENDING");
  const [items, setItems] = useState<Summary[]>([]);
  const [selected, setSelected] = useState<Detail | null>(null);
  const [notes, setNotes] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch(`/api/admin/applications?status=${status}`);
    const data = await response.json();
    if (response.ok) setItems(data.applications);
    else setError(data.error);
  }, [status]);
  useEffect(() => {
    void load();
    setSelected(null);
  }, [load]);
  async function open(id: string) {
    const response = await fetch(`/api/admin/applications/${id}`);
    const data = await response.json();
    if (response.ok) {
      setSelected(data.application);
      setNotes(data.application.verificationNotes ?? "");
    } else setError(data.error);
  }
  async function review(action: "approve" | "reject") {
    if (!selected) return;
    const response = await fetch(`/api/admin/applications/${selected.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action,
        verificationNotes: notes,
        rejectionReason: reason,
      }),
    });
    const data = await response.json();
    if (!response.ok) return setError(data.error);
    setSelected(null);
    setReason("");
    setNotes("");
    void load();
  }
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="font-heading text-4xl font-semibold">Applications</h1>
      <div className="mt-6 flex gap-2">
        {["PENDING", "APPROVED", "REJECTED"].map((value) => (
          <button
            key={value}
            onClick={() => setStatus(value)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${status === value ? "bg-accent text-white" : "bg-card"}`}
          >
            {value}
          </button>
        ))}
      </div>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-2xl bg-card p-4">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => void open(item.id)}
              className="block w-full border-b p-4 text-left hover:bg-ground"
            >
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-secondary">
                {item.mobile} · {item.heardFrom}
              </p>
              <p className="mt-1 text-xs">
                {new Date(item.createdAt).toLocaleString()}
              </p>
            </button>
          ))}
          {items.length === 0 && (
            <p className="p-4 text-secondary">No applications.</p>
          )}
        </section>
        {selected && (
          <section className="rounded-2xl bg-card p-6">
            <h2 className="text-2xl font-semibold">{selected.name}</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="font-semibold">Mobile</dt>
                <dd>{selected.mobile}</dd>
              </div>
              <div>
                <dt className="font-semibold">Address</dt>
                <dd>{selected.address}</dd>
              </div>
              <div>
                <dt className="font-semibold">Heard about us</dt>
                <dd>{selected.heardFrom}</dd>
              </div>
            </dl>
            {selected.status === "PENDING" ? (
              <div className="mt-6 grid gap-3">
                <label className="font-semibold">
                  Verification notes
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-2 w-full rounded-xl border p-3"
                  />
                </label>
                <label className="font-semibold">
                  Rejection reason (required to reject)
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-2 w-full rounded-xl border p-3"
                  />
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => void review("approve")}
                    className="rounded-xl bg-green-700 px-4 py-3 font-semibold text-white"
                  >
                    Approve and verify KYC
                  </button>
                  <button
                    onClick={() => void review("reject")}
                    className="rounded-xl bg-red-700 px-4 py-3 font-semibold text-white"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-xl bg-ground p-4">
                <p>Status: {selected.status}</p>
                {selected.status === "REJECTED" && (
                  <p className="mt-2">Reason: {selected.rejectionReason}</p>
                )}
                <p className="mt-2">KYC: {selected.kycStatus}</p>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

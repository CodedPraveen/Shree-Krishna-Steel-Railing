"use client";
import { FormEvent, useEffect, useState } from "react";
type Partner = {
  id: string;
  name: string;
  mobile: string;
  address: string | null;
  status: string;
  isTrusted: boolean;
};
export default function PartnerDetailClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [id, setId] = useState("");
  const [partner, setPartner] = useState<Partner | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    void params
      .then((p) => {
        setId(p.id);
        return fetch(`/api/admin/partners/${p.id}`);
      })
      .then((r) => r.json())
      .then((d) => {
        if (d.partner) {
          setPartner(d.partner);
          setName(d.partner.name);
          setAddress(d.partner.address ?? "");
        } else setMessage(d.error ?? "Unable to load partner");
      });
  }, [params]);
  async function save(e: FormEvent) {
    e.preventDefault();
    const r = await fetch(`/api/admin/partners/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, address }),
    });
    const d = await r.json();
    if (r.ok) {
      setPartner(d.partner);
      setMessage("Partner details saved.");
    } else setMessage(d.error);
  }
  async function setStatus(status: string) {
    const r = await fetch(`/api/admin/partners/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const d = await r.json();
    if (r.ok) {
      setPartner(d.partner);
      setMessage(
        status === "DISABLED" ? "Partner disabled." : "Partner enabled.",
      );
    } else setMessage(d.error);
  }
  async function setTrusted(isTrusted: boolean) {
    const r = await fetch(`/api/admin/partners/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ isTrusted }),
    });
    const d = await r.json();
    if (r.ok) {
      setPartner(d.partner);
      setMessage("Trusted setting saved.");
    } else setMessage(d.error);
  }
  if (!partner)
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-slate-600">{message || "Loading partner..."}</p>
      </main>
    );
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">
        SteelRail / Partner
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-slate-950">
        {partner.name}
      </h1>
      <p className="mt-2 text-slate-600">{partner.mobile}</p>
      <form
        onSubmit={save}
        className="mt-8 space-y-5 rounded-2xl bg-white p-6 shadow-sm"
      >
        <label className="block text-sm font-medium">
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-xl border p-3"
          />
        </label>
        <label className="block text-sm font-medium">
          Address
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-2 min-h-28 w-full rounded-xl border p-3"
          />
        </label>
        <button className="rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white">
          Save details
        </button>
      </form>
      <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          Account status: <strong>{partner.status}</strong>
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() =>
              void setStatus(
                partner.status === "ACTIVE" ? "DISABLED" : "ACTIVE",
              )
            }
            className="rounded-xl border border-slate-300 px-4 py-3 font-semibold"
          >
            {partner.status === "ACTIVE" ? "Disable account" : "Enable account"}
          </button>
          <button
            onClick={() => void setTrusted(!partner.isTrusted)}
            className="rounded-xl border border-orange-300 px-4 py-3 font-semibold text-orange-700"
          >
            Set trusted: {partner.isTrusted ? "Yes" : "No"}
          </button>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Trusted setting is an admin-only operational control.
        </p>
      </section>
      {message && <p className="mt-4 text-sm text-slate-600">{message}</p>}
    </main>
  );
}

"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
type Partner = {
  id: string;
  name: string;
  mobile: string;
  address: string | null;
  status: string;
  isTrusted: boolean;
};
export default function PartnersClient() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch(
      `/api/admin/partners?q=${encodeURIComponent(query)}`,
    );
    const data = await response.json();
    if (response.ok) setPartners(data.partners);
    else setError(data.error);
  }, [query]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 150);
    return () => clearTimeout(timer);
  }, [load]);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">
        SteelRail / Admin
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-slate-950">Partners</h1>
      <p className="mt-2 text-slate-600">
        Manage partner accounts and operational trust settings.
      </p>
      <input
        aria-label="Search partners"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or mobile"
        className="mt-8 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
      />
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Mobile</th>
              <th className="p-4">Address</th>
              <th className="p-4">Status</th>
              <th className="p-4">Trusted</th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner) => (
              <tr key={partner.id} className="border-t border-slate-100">
                <td className="p-4 font-medium">
                  <Link
                    className="hover:text-orange-600"
                    href={`/admin/partners/${partner.id}`}
                  >
                    {partner.name}
                  </Link>
                </td>
                <td className="p-4">{partner.mobile}</td>
                <td className="p-4">{partner.address || "—"}</td>
                <td className="p-4">{partner.status}</td>
                <td className="p-4">{partner.isTrusted ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {partners.length === 0 && (
          <p className="p-8 text-center text-slate-500">No partners found.</p>
        )}
      </div>
    </main>
  );
}

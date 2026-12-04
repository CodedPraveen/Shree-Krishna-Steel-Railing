"use client";
import { FormEvent, useEffect, useState } from "react";
type User = {
  id: string;
  name: string;
  mobile: string;
  role: string;
  status: string;
};
export default function UsersClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    address: "",
    role: "PARTNER",
  });
  const [error, setError] = useState("");
  async function load() {
    const r = await fetch("/api/admin/users");
    const d = await r.json();
    if (r.ok) setUsers(d.users);
    else setError(d.error);
  }
  useEffect(() => {
    void load();
  }, []);
  async function create(e: FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await r.json();
    if (!r.ok) return setError(d.error);
    setForm({ name: "", mobile: "", address: "", role: "PARTNER" });
    void load();
  }
  async function disable(id: string) {
    await fetch(`/api/admin/users/${id}/disable`, { method: "POST" });
    void load();
  }
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-slate-950">User management</h1>
      <p className="mt-2 text-slate-600">
        Create and disable access for Phase 1 accounts.
      </p>
      <form
        onSubmit={create}
        className="mt-8 grid gap-3 rounded-2xl bg-white p-6 shadow-sm sm:grid-cols-2"
      >
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-xl border p-3"
        />
        <input
          required
          placeholder="Mobile"
          value={form.mobile}
          onChange={(e) => setForm({ ...form, mobile: e.target.value })}
          className="rounded-xl border p-3"
        />
        <input
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="rounded-xl border p-3"
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="rounded-xl border p-3"
        >
          <option value="PARTNER">Partner</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button className="rounded-xl bg-orange-600 p-3 font-semibold text-white sm:col-span-2">
          Create user
        </button>
        {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      </form>
      <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Mobile</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-4">{u.name}</td>
                <td className="p-4">{u.mobile}</td>
                <td className="p-4">{u.role}</td>
                <td className="p-4">{u.status}</td>
                <td className="p-4">
                  {u.status === "ACTIVE" && (
                    <button
                      onClick={() => void disable(u.id)}
                      className="text-red-600"
                    >
                      Disable
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

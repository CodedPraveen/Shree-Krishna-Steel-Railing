"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { messages } from "@/lib/i18n";
const copy = messages.en;
export default function ApplicationStatusPage() {
  const [mobile, setMobile] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  async function check(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(
      `/api/partner-applications/status?mobile=${encodeURIComponent(mobile)}`,
    );
    const data = await response.json();
    if (!response.ok) return setError(data.error);
    setStatus(data.status);
  }
  return (
    <main className="mx-auto min-h-screen max-w-xl px-5 py-10">
      <Link href="/" className="text-sm font-semibold text-accent">
        Shree Krishna Steel Railing
      </Link>
      <h1 className="mt-8 font-heading text-4xl font-semibold">
        {copy.statusTitle}
      </h1>
      <form
        onSubmit={(event) => void check(event)}
        className="mt-8 grid gap-5 rounded-2xl bg-card p-6 shadow-sm"
      >
        <label className="font-semibold">
          Mobile number
          <input
            required
            inputMode="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3"
          />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="rounded-xl bg-accent px-5 py-3 font-semibold text-white">
          {copy.checkStatus}
        </button>
        {status && (
          <p className="rounded-xl bg-ground p-4 text-lg font-semibold">
            {status}
          </p>
        )}
      </form>
    </main>
  );
}

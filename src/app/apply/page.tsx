"use client";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { messages } from "@/lib/i18n";
import { trackEvent } from "@/lib/tracking/meta";
import { trackGtagEvent } from "@/lib/tracking/google";
const copy = messages.en;
const field = "mt-2 w-full rounded-xl border border-border bg-card px-4 py-3";
const heardFrom = [
  "Google ad",
  "Facebook ad",
  "WhatsApp",
  "Friend or partner",
  "Other",
];

export default function ApplyPage() {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    address: "",
    heardFrom: heardFrom[0],
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/partner-applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok)
      return setError(data.error ?? "We could not submit your application.");
    trackEvent("CompleteRegistration");
    trackGtagEvent("sign_up");
    setSubmitted(true);
  }
  if (submitted)
    return (
      <main className="mx-auto min-h-screen max-w-xl px-5 py-16">
        <section className="rounded-2xl bg-card p-8 shadow-sm">
          <h1 className="font-heading text-3xl font-semibold">
            {copy.applyTitle}
          </h1>
          <p className="mt-5 leading-7 text-secondary">
            {copy.applicationConfirmation}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/apply/status"
              className="rounded-xl bg-accent px-5 py-3 font-semibold text-white"
            >
              {copy.applicationStatus}
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-border px-5 py-3 font-semibold"
            >
              Back to homepage
            </Link>
          </div>
        </section>
      </main>
    );
  return (
    <main className="mx-auto min-h-screen max-w-xl px-5 py-10">
      <Link href="/" className="text-sm font-semibold text-accent">
        {copy.shopName ?? "Shree Krishna Steel Railing"}
      </Link>
      <h1 className="mt-8 font-heading text-4xl font-semibold">
        {copy.applyTitle}
      </h1>
      <p className="mt-3 text-secondary">{copy.applyIntro}</p>
      <form
        onSubmit={(event) => void submit(event)}
        className="mt-8 grid gap-5 rounded-2xl bg-card p-6 shadow-sm"
      >
        <label className="font-semibold">
          {copy.fullName}
          <input
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-semibold">
          Mobile number
          <input
            required
            inputMode="tel"
            placeholder="98765 43210"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-semibold">
          {copy.addressLabel}
          <textarea
            required
            minLength={5}
            rows={3}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className={field}
          />
        </label>
        <label className="font-semibold">
          {copy.heardFrom}
          <select
            value={form.heardFrom}
            onChange={(e) => setForm({ ...form, heardFrom: e.target.value })}
            className={field}
          >
            {heardFrom.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="rounded-xl bg-accent px-5 py-3 font-semibold text-white">
          {copy.submitApplication}
        </button>
        <Link
          href="/apply/status"
          className="text-center text-sm font-semibold text-accent"
        >
          {copy.applicationStatus}
        </Link>
      </form>
    </main>
  );
}

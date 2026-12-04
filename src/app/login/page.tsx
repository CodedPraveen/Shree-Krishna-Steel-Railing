"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";
export default function LoginPage() {
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const response = await fetch(
      sent ? "/api/auth/otp/verify" : "/api/auth/otp/request",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sent ? { mobile, code } : { mobile }),
      },
    );
    const data = await response.json();
    if (!response.ok) return setError(data.error ?? data.message);
    if (!sent) setSent(true);
    else router.push(data.role === "PARTNER" ? "/partner" : "/admin");
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-12">
      <section className="w-full rounded-3xl bg-white p-8 shadow-xl shadow-slate-200/60">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">
          SteelRail
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
          {t("loginTitle")}
        </h1>
        <p className="mt-3 text-slate-600">{t("loginIntro")}</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            {t("mobileLabel")}
            <input
              required
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+91 98765 43210"
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </label>
          {sent && (
            <label className="block text-sm font-medium text-slate-700">
              {t("otpLabel")}
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 tracking-[0.4em] outline-none focus:ring-2 focus:ring-orange-500"
              />
            </label>
          )}
          <button className="w-full rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white hover:bg-orange-600">
            {sent ? t("verifyCode") : t("sendCode")}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {sent && <p className="text-sm text-slate-500">{t("contactShop")}</p>}
        </form>
      </section>
    </main>
  );
}

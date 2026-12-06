"use client";

import { useCallback, useEffect, useState } from "react";
import { notificationCopy as copy } from "@/lib/whatsapp-copy";

type Row = {
  id: string;
  recipientMobile: string;
  template: string;
  waLink: string | null;
};

export default function Notifications() {
  const [status, setStatus] = useState<"PENDING" | "SENT">("PENDING");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState(false);
  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await fetch(
          `/api/admin/notifications?status=${status}`,
          { signal },
        );
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!signal?.aborted) setRows(data.notifications);
      } catch {
        if (!signal?.aborted) setError(true);
      }
    },
    [status],
  );
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function markSent(id: string) {
    try {
      const response = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error();
      setRows((items) => items.filter((item) => item.id !== id));
      window.dispatchEvent(new Event("notifications-updated"));
    } catch {
      setError(true);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="font-heading text-4xl font-semibold">{copy.title}</h1>
      <div className="my-6 flex gap-3">
        {(["PENDING", "SENT"] as const).map((value) => (
          <button
            key={value}
            aria-pressed={status === value}
            className="min-h-11 rounded-xl border border-border bg-card px-4 aria-pressed:bg-accent aria-pressed:text-white"
            onClick={() => {
              if (value !== status) {
                setRows([]);
                setError(false);
                setStatus(value);
              }
            }}
          >
            {value === "PENDING" ? copy.pending : copy.sent}
          </button>
        ))}
      </div>
      {error && <p role="alert">{copy.error}</p>}
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-card p-4"
          >
            <div>
              <p className="font-semibold">{row.recipientMobile}</p>
              <p>{row.template}</p>
            </div>
            {status === "PENDING" && row.waLink && (
              <div className="flex flex-wrap gap-3">
                <a
                  href={row.waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-accent px-4 py-3 text-white"
                >
                  {copy.send}
                </a>
                <button
                  className="rounded-xl border border-border px-4 py-3"
                  onClick={() => void markSent(row.id)}
                >
                  {copy.markSent}
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {!rows.length && !error && <p>{copy.empty}</p>}
    </main>
  );
}

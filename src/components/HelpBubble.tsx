"use client";

import { FormEvent, KeyboardEvent, useRef, useState } from "react";

type Turn = { role: "user" | "model"; content: string; warning?: boolean };
const fallback =
  "I could not connect right now. Please contact us on WhatsApp for help.";

export function HelpBubble({ whatsappHref }: { whatsappHref: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);

  async function send(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || pending) return;
    const history = turns
      .filter((turn) => !turn.warning)
      .slice(-6)
      .map(({ role, content }) => ({ role, content: content.slice(0, 500) }));
    setTurns((current) => [...current, { role: "user", content: message }]);
    setDraft("");
    setPending(true);
    let reply: Turn;
    try {
      const response = await fetch("/api/partner/help", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      if (response.status === 429) {
        reply = {
          role: "model",
          content:
            "You’ve reached the hourly help limit. Please try again later.",
          warning: true,
        };
      } else {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (typeof data.message !== "string") throw new Error();
        reply = {
          role: "model",
          content: data.message,
          warning: data.fallback === true,
        };
      }
    } catch {
      reply = { role: "model", content: fallback, warning: true };
    }
    setTurns((current) => [...current, reply]);
    setPending(false);
    requestAnimationFrame(() => {
      if (transcript.current)
        transcript.current.scrollTop = transcript.current.scrollHeight;
      if (dialog.current?.open && document.activeElement === dialog.current)
        field.current?.focus();
    });
  }

  function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>(
      "button:not(:disabled), input:not(:disabled), a[href]",
    );
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Open help"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          field.current?.focus();
        }}
        className="fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-accent text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <svg
          aria-hidden="true"
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M8 8a4 4 0 1 1 6 3.5c-1.3.8-2 1.5-2 3" />
          <path d="M12 19h.01" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="partner-help-title"
        onClose={() => trigger.current?.focus()}
        onCancel={(event) => {
          event.preventDefault();
          dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialog.current?.close();
          } else trapTab(event);
        }}
        className="fixed inset-auto bottom-24 right-0 m-0 max-h-[min(480px,calc(100dvh-7rem))] w-full max-w-none overflow-hidden rounded-xl border border-border bg-card text-ink shadow-xl open:flex open:flex-col min-[480px]:right-6 min-[480px]:w-80"
      >
        <header className="flex items-center justify-between border-b border-border pl-4">
          <h2
            id="partner-help-title"
            className="font-heading text-lg font-semibold"
          >
            Help
          </h2>
          <button
            type="button"
            aria-label="Close help"
            className="size-14 text-2xl"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </header>
        <div
          ref={transcript}
          role="log"
          aria-label="Chat messages"
          className="min-h-24 flex-1 space-y-3 overflow-y-auto p-4"
        >
          {!turns.length && (
            <p className="text-sm text-secondary">
              Ask how the partner website works. Please keep customer and
              account details private.
            </p>
          )}
          {turns.map((turn, index) => (
            <div
              key={index}
              className={`w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 text-sm ${turn.warning ? "bg-amber-100 text-amber-950" : turn.role === "user" ? "ml-auto bg-accent text-white" : "bg-ground text-ink"}`}
            >
              {turn.content}
              {turn.warning && whatsappHref !== "#contact-details" && (
                <a
                  href={whatsappHref}
                  className="flex min-h-14 items-center underline"
                >
                  Contact us on WhatsApp
                </a>
              )}
            </div>
          ))}
          {pending && (
            <p role="status" aria-label="Waiting for a reply">
              ...
            </p>
          )}
        </div>
        <form
          onSubmit={(event) => void send(event)}
          className="flex gap-2 border-t border-border p-2"
        >
          <input
            ref={field}
            aria-label="Your message"
            maxLength={500}
            disabled={pending}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-h-14 min-w-0 flex-1 rounded-lg border border-secondary px-3"
          />
          <button
            disabled={pending || !draft.trim()}
            className="min-h-14 min-w-14 rounded-lg bg-accent px-3 font-semibold text-white disabled:bg-ground disabled:text-secondary"
          >
            Send
          </button>
        </form>
      </dialog>
    </>
  );
}

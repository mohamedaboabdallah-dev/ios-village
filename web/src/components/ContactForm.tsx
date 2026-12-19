"use client";

import { useState } from "react";

export function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) }).catch(() => null);
    if (res?.ok) return setState("sent");
    const body = await res?.json().catch(() => null);
    setError(body?.error ?? "The message didn't send. Check your connection and try again, or email us directly.");
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-2xl bg-seaglass p-6">
        <p className="font-display text-2xl text-navy">Message sent</p>
        <p className="mt-2">Thanks — we&apos;ll reply by email, usually within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="c-name">
            Your name
          </label>
          <input id="c-name" name="name" required className="field" autoComplete="name" />
        </div>
        <div>
          <label className="field-label" htmlFor="c-email">
            Email
          </label>
          <input id="c-email" name="email" type="email" required className="field" autoComplete="email" />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="c-subject">
          Subject
        </label>
        <input id="c-subject" name="subject" className="field" defaultValue={defaultSubject} />
      </div>
      <div>
        <label className="field-label" htmlFor="c-msg">
          Message
        </label>
        <textarea id="c-msg" name="message" required rows={6} className="field resize-y" />
      </div>
      {/* honeypot */}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && (
        <p role="alert" className="text-bougainvillea">
          {error}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="btn btn-primary justify-self-start disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

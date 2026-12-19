"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useMounted } from "@/lib/hooks";

export function isoDay(offsetDays = 0, from = new Date()) {
  const d = new Date(Date.UTC(from.getFullYear(), from.getMonth(), from.getDate() + offsetDays));
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Dates + guests form. Sends people to /booking with the search in the URL. */
export function BookingSearch({
  room,
  layout = "bar",
  initial,
}: {
  room?: string;
  layout?: "bar" | "stack";
  initial?: { checkIn?: string; checkOut?: string; adults?: number };
}) {
  const router = useRouter();
  const id = useId();
  // dates depend on "now", so fill them in after mount (keeps the page prerenderable)
  const mounted = useMounted();
  const [ciChoice, setCheckIn] = useState(initial?.checkIn ?? "");
  const [coChoice, setCheckOut] = useState(initial?.checkOut ?? "");
  const today = mounted ? isoDay() : "";
  const checkIn = ciChoice || (mounted ? isoDay(7) : "");
  const checkOut = coChoice || (mounted ? isoDay(10) : "");
  const [adults, setAdults] = useState(initial?.adults ?? 2);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ checkIn, checkOut, adults: String(adults) });
    if (room) q.set("room", room);
    router.push(`/booking?${q}`);
  };

  const grid = layout === "bar" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.7fr_auto] lg:items-end" : "grid gap-4";

  return (
    <form onSubmit={submit} className={grid}>
      <div>
        <label htmlFor={`${id}-in`} className="field-label">
          Check-in
        </label>
        <input
          id={`${id}-in`}
          type="date"
          className="field"
          min={today || undefined}
          value={checkIn}
          required
          onChange={(e) => {
            const v = e.target.value;
            setCheckIn(v);
            if (v && checkOut <= v) setCheckOut(addDays(v, 1));
          }}
        />
      </div>
      <div>
        <label htmlFor={`${id}-out`} className="field-label">
          Check-out
        </label>
        <input id={`${id}-out`} type="date" className="field" min={checkIn || today ? addDays(checkIn || today, 1) : undefined} value={checkOut} required onChange={(e) => setCheckOut(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`${id}-ad`} className="field-label">
          Adults
        </label>
        <select id={`${id}-ad`} className="field" value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
          {[1, 2].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "adult" : "adults"}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className={`btn btn-primary ${layout === "bar" ? "sm:col-span-2 lg:col-span-1" : ""} !py-[0.9rem]`}>
        Check availability
      </button>
    </form>
  );
}

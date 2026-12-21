import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { useCallback, useEffect, useId, useState } from "react";
import { formatPrice, getRoom, rooms, site } from "@/content/site";
import { addDays, isoDay } from "./BookingSearch";
import type { Reservation, RoomOffer } from "@/lib/booking/types";

type Search = { checkIn: string; checkOut: string; adults: number };

const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export function BookingFlow({ initial }: { initial: { checkIn?: string; checkOut?: string; adults?: number; room?: string } }) {
  const id = useId();
  const [search, setSearch] = useState<Search>({
    checkIn: initial.checkIn ?? isoDay(7),
    checkOut: initial.checkOut ?? isoDay(10),
    adults: initial.adults && initial.adults > 0 ? initial.adults : 2,
  });
  const [offers, setOffers] = useState<RoomOffer[] | null>(null);
  const [selected, setSelected] = useState<string | undefined>(initial.room);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reservation, setReservation] = useState<Reservation | null>(null);

  const check = useCallback(async (s: Search) => {
    setLoading(true);
    setError("");
    try {
      const q = new URLSearchParams({ checkIn: s.checkIn, checkOut: s.checkOut, adults: String(s.adults) });
      const res = await fetch(`/api/availability?${q}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setOffers(body.offers);
      window.history.replaceState(null, "", `/booking?${q}${selected ? `&room=${selected}` : ""}`);
    } catch (e) {
      setOffers(null);
      setError(e instanceof Error && e.message ? e.message : "Couldn't check availability.");
    } finally {
      setLoading(false);
    }
  }, [selected]);

  // run the search straight away when arriving with dates in the URL
  useEffect(() => {
    // fetching on mount is the intent here: arriving from a search should show results immediately
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial.checkIn && initial.checkOut) check(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const offer = offers?.find((o) => o.roomSlug === selected);
  const room = selected ? getRoom(selected) : undefined;

  async function reserve(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const res = await fetch("/api/reservations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ roomSlug: selected, ...search, guest: f }),
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setSubmitting(false);
    if (res?.ok) {
      setReservation(body.reservation);
      window.scrollTo({ top: 0 });
    } else setError(body?.error ?? `The request didn't go through. Call ${site.contact.phone} and we'll book it for you.`);
  }

  if (reservation) {
    const r = getRoom(reservation.roomSlug);
    return (
      <section role="status" className="mt-10 overflow-hidden rounded-[28px] bg-white shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)] md:grid md:grid-cols-[0.8fr_1.2fr]">
        {r && (
          <div className="relative min-h-64">
            <Image src={r.image} alt="" fill sizes="400px" className="object-cover" />
          </div>
        )}
        <div className="p-8 sm:p-10">
          <p className="font-display text-3xl text-navy">Request received</p>
          <p className="mt-3 text-lg">
            Your reference is <strong className="font-medium">{reservation.id}</strong>. We&apos;ll confirm your {r?.name} by email to{" "}
            {reservation.guest.email}, usually within a few hours.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-y-3 border-t border-navy/15 pt-6">
            <dt className="text-stone">Arrive</dt>
            <dd>{fmtDate(reservation.checkIn)}</dd>
            <dt className="text-stone">Leave</dt>
            <dd>{fmtDate(reservation.checkOut)}</dd>
            <dt className="text-stone">Guests</dt>
            <dd>{reservation.adults} adults</dd>
            <dt className="text-stone">Estimated total</dt>
            <dd>{formatPrice(reservation.total)}</dd>
          </dl>
          <p className="mt-6 text-sm text-stone">No payment has been taken. Questions? Call {site.contact.phone}.</p>
          <Link href="/" className="btn btn-primary mt-8">
            Back to the home page
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="mt-10 space-y-8">
      {/* Step 1: dates */}
      <section className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)] sm:p-8">
        <h2 className="flex items-center gap-3 font-display text-2xl text-navy">
          <Step n={1} /> Dates and guests
        </h2>
        <form
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.7fr_auto] lg:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            check(search);
          }}
        >
          <div>
            <label className="field-label" htmlFor={`${id}-in`}>
              Check-in
            </label>
            <input
              id={`${id}-in`}
              type="date"
              className="field"
              required
              min={isoDay()}
              value={search.checkIn}
              onChange={(e) => {
                const v = e.target.value;
                setSearch((s) => ({ ...s, checkIn: v, checkOut: s.checkOut <= v ? addDays(v, 1) : s.checkOut }));
              }}
            />
          </div>
          <div>
            <label className="field-label" htmlFor={`${id}-out`}>
              Check-out
            </label>
            <input
              id={`${id}-out`}
              type="date"
              className="field"
              required
              min={addDays(search.checkIn || isoDay(), 1)}
              value={search.checkOut}
              onChange={(e) => setSearch((s) => ({ ...s, checkOut: e.target.value }))}
            />
          </div>
          <div>
            <label className="field-label" htmlFor={`${id}-ad`}>
              Adults
            </label>
            <select id={`${id}-ad`} className="field" value={search.adults} onChange={(e) => setSearch((s) => ({ ...s, adults: Number(e.target.value) }))}>
              <option value={1}>1 adult</option>
              <option value={2}>2 adults</option>
            </select>
          </div>
          <button className="btn btn-primary sm:col-span-2 lg:col-span-1" disabled={loading}>
            {loading ? "Checking…" : offers ? "Update search" : "Check availability"}
          </button>
        </form>
        {error && !offers && (
          <p role="alert" className="mt-4 text-bougainvillea">
            {error}
          </p>
        )}
      </section>

      {/* Step 2: room */}
      {offers && (
        <section className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)] sm:p-8" aria-live="polite">
          <h2 className="flex items-center gap-3 font-display text-2xl text-navy">
            <Step n={2} /> Choose a room
          </h2>
          <p className="mt-2 text-stone">
            {fmtDate(search.checkIn)} to {fmtDate(search.checkOut)}, {offers[0]?.nights ?? 0} {offers[0]?.nights === 1 ? "night" : "nights"}
          </p>
          <ul className="mt-6 grid gap-4">
            {rooms.map((r) => {
              const o = offers.find((x) => x.roomSlug === r.slug);
              const soldOut = !o || o.available < 1;
              const isSel = selected === r.slug;
              return (
                <li key={r.slug}>
                  <label
                    className={`flex cursor-pointer items-center gap-5 rounded-2xl border p-3 pr-5 transition-colors ${
                      soldOut ? "cursor-not-allowed opacity-50" : isSel ? "border-navy bg-seaglass/50" : "border-navy/15 hover:border-navy/40"
                    }`}
                  >
                    <input type="radio" name="room" className="sr-only" disabled={soldOut} checked={isSel} onChange={() => setSelected(r.slug)} />
                    <span className="arch relative block h-24 w-20 shrink-0">
                      <Image src={r.image} alt="" fill sizes="80px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl">{r.name}</span>
                      <span className="block text-sm text-stone">
                        {r.view} · {r.beds}
                      </span>
                      {o && !soldOut && o.available <= 2 && <span className="mt-1 block text-sm text-bougainvillea">Only {o.available} left for these dates</span>}
                    </span>
                    <span className="text-right">
                      {soldOut ? (
                        <span className="text-stone">Fully booked</span>
                      ) : (
                        <>
                          <span className="block font-medium">{formatPrice(o.total)}</span>
                          <span className="text-sm text-stone">{formatPrice(o.pricePerNight)} a night</span>
                        </>
                      )}
                    </span>
                    <span className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${isSel ? "border-navy" : "border-navy/30"}`} aria-hidden>
                      {isSel && <span className="size-3 rounded-full bg-navy" />}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Step 3: guest */}
      {offers && offer && room && offer.available > 0 && (
        <section className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)] sm:p-8">
          <h2 className="flex items-center gap-3 font-display text-2xl text-navy">
            <Step n={3} /> Your details
          </h2>
          <form onSubmit={reserve} className="mt-6 grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="firstName" label="First name" autoComplete="given-name" />
              <Field name="lastName" label="Last name" autoComplete="family-name" />
              <Field name="email" label="Email" type="email" autoComplete="email" />
              <Field name="phone" label="Phone (with country code)" type="tel" autoComplete="tel" />
            </div>
            <div>
              <label className="field-label" htmlFor="b-notes">
                Anything we should know? (optional)
              </label>
              <textarea id="b-notes" name="notes" rows={3} className="field" placeholder="Arrival time, a celebration, dietary needs…" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-limewash p-5">
              <p>
                {room.name}, {offer.nights} {offer.nights === 1 ? "night" : "nights"}
                <span className="block font-display text-2xl text-navy">{formatPrice(offer.total)}</span>
              </p>
              <button className="btn btn-primary" disabled={submitting}>
                {submitting ? "Sending request…" : "Request this room"}
              </button>
            </div>
            <p className="text-sm text-stone">No payment now. We&apos;ll confirm availability and payment details by email.</p>
            {error && (
              <p role="alert" className="text-bougainvillea">
                {error}
              </p>
            )}
          </form>
        </section>
      )}
    </div>
  );
}

function Step({ n }: { n: number }) {
  return <span className="grid size-8 place-items-center rounded-full bg-navy font-sans text-sm text-white">{n}</span>;
}

function Field({ name, label, type = "text", autoComplete }: { name: string; label: string; type?: string; autoComplete?: string }) {
  return (
    <div>
      <label className="field-label" htmlFor={`b-${name}`}>
        {label}
      </label>
      <input id={`b-${name}`} name={name} type={type} required autoComplete={autoComplete} className="field" />
    </div>
  );
}

import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { rooms, site } from "../../content/site";
import {
  BookingError,
  nightsBetween,
  type AvailabilityQuery,
  type BookingProvider,
  type Reservation,
  type ReservationInput,
  type RoomOffer,
} from "./types";

/**
 * Development / fallback provider.
 * Uses room inventory + prices from content/site.ts and stores requests in data/reservations.json.
 * Reservations are created as "pending" — staff confirm them by phone/email.
 * Not suitable for serverless production (ephemeral disk): swap for a DB or the real PMS.
 */
// Serverless hosts (Vercel) only allow writing to the temp dir, and it doesn't last between requests:
// there the record of a request is the notification (NOTIFY_WEBHOOK_URL), not this file.
const file = process.env.VERCEL
  ? path.join(os.tmpdir(), "ios-reservations.json")
  : path.join(process.cwd(), "data", "reservations.json");

async function readAll(): Promise<Reservation[]> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    return [];
  }
}

async function writeAll(list: Reservation[]) {
  try {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(list, null, 2));
  } catch (e) {
    // a read-only disk must not cost the guest their request; it is still forwarded by notify()
    console.error("[booking:local] could not save reservations", e);
  }
}

function overlaps(a: { checkIn: string; checkOut: string }, b: { checkIn: string; checkOut: string }) {
  return a.checkIn < b.checkOut && b.checkIn < a.checkOut;
}

export class LocalProvider implements BookingProvider {
  readonly id = "local";

  async searchAvailability(q: AvailabilityQuery): Promise<RoomOffer[]> {
    const nights = nightsBetween(q.checkIn, q.checkOut);
    if (nights < 1 || nights > 60) throw new BookingError("Stays can be 1 to 60 nights");
    const existing = await readAll();
    return rooms
      .filter((r) => r.maxAdults >= q.adults)
      .map((r) => {
        const taken = existing.filter((b) => b.roomSlug === r.slug && overlaps(b, q)).length;
        return {
          roomSlug: r.slug,
          available: Math.max(0, r.inventory - taken),
          nights,
          pricePerNight: r.priceFrom,
          total: r.priceFrom * nights,
          currency: site.currency,
        };
      });
  }

  async createReservation(input: ReservationInput): Promise<Reservation> {
    const offers = await this.searchAvailability(input);
    const offer = offers.find((o) => o.roomSlug === input.roomSlug);
    if (!offer) throw new BookingError("That room doesn't take this many guests");
    if (offer.available < 1) throw new BookingError("That room was just booked for these dates. Pick another room or change dates.", 409);
    const reservation: Reservation = {
      ...input,
      id: "IOS-" + randomUUID().slice(0, 8).toUpperCase(),
      status: "pending",
      total: offer.total,
      currency: offer.currency,
      createdAt: new Date().toISOString(),
    };
    const all = await readAll();
    all.push(reservation);
    await writeAll(all);
    return reservation;
  }
}

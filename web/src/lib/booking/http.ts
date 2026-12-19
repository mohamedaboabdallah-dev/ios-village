import {
  BookingError,
  type AvailabilityQuery,
  type BookingProvider,
  type Reservation,
  type ReservationInput,
  type RoomOffer,
} from "./types";

/**
 * Generic adapter for an external booking API (PMS, channel manager, or a small
 * endpoint added to the existing WordPress site).
 *
 * Expected contract (adapt the mapping below to the real API):
 *   GET  {BOOKING_API_URL}/availability?checkIn&checkOut&adults  -> RoomOffer[]
 *   POST {BOOKING_API_URL}/reservations  (ReservationInput JSON) -> Reservation
 * Auth: "Authorization: Bearer {BOOKING_API_KEY}" when set.
 */
export class HttpProvider implements BookingProvider {
  readonly id = "http";
  constructor(private baseUrl: string, private apiKey?: string) {}

  private headers() {
    const h: Record<string, string> = { "content-type": "application/json", accept: "application/json" };
    if (this.apiKey) h.authorization = `Bearer ${this.apiKey}`;
    return h;
  }

  private async call<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, { ...init, headers: this.headers(), cache: "no-store" });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new BookingError(text || `Booking service returned ${res.status}`, res.status >= 500 ? 502 : res.status);
    }
    return res.json() as Promise<T>;
  }

  searchAvailability(q: AvailabilityQuery) {
    const p = new URLSearchParams({ checkIn: q.checkIn, checkOut: q.checkOut, adults: String(q.adults) });
    return this.call<RoomOffer[]>(`${this.baseUrl}/availability?${p}`);
  }

  createReservation(input: ReservationInput) {
    return this.call<Reservation>(`${this.baseUrl}/reservations`, { method: "POST", body: JSON.stringify(input) });
  }
}

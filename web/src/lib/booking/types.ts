import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const availabilityQuery = z
  .object({
    checkIn: isoDate,
    checkOut: isoDate,
    adults: z.coerce.number().int().min(1).max(8),
  })
  .refine((q) => q.checkOut > q.checkIn, { message: "Check-out must be after check-in", path: ["checkOut"] });

export type AvailabilityQuery = z.infer<typeof availabilityQuery>;

export type RoomOffer = {
  roomSlug: string;
  available: number;
  nights: number;
  pricePerNight: number;
  total: number;
  currency: string;
};

export const reservationInput = z
  .object({
    roomSlug: z.string().min(1),
    checkIn: isoDate,
    checkOut: isoDate,
    adults: z.coerce.number().int().min(1).max(8),
    guest: z.object({
      firstName: z.string().trim().min(1, "Enter a first name").max(80),
      lastName: z.string().trim().min(1, "Enter a last name").max(80),
      email: z.email("Enter a valid email"),
      phone: z.string().trim().min(6, "Enter a phone number").max(30),
      notes: z.string().trim().max(1000).optional().default(""),
    }),
  })
  .refine((q) => q.checkOut > q.checkIn, { message: "Check-out must be after check-in", path: ["checkOut"] });

export type ReservationInput = z.infer<typeof reservationInput>;

export type Reservation = ReservationInput & {
  id: string;
  status: "pending" | "confirmed";
  total: number;
  currency: string;
  createdAt: string;
};

/**
 * Anything that can answer "what's free?" and "hold this room".
 * Implement this for the hotel's PMS / channel manager / WordPress booking plugin
 * and select it with BOOKING_PROVIDER in .env.
 */
export interface BookingProvider {
  readonly id: string;
  searchAvailability(q: AvailabilityQuery): Promise<RoomOffer[]>;
  createReservation(input: ReservationInput): Promise<Reservation>;
}

export class BookingError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const ms = Date.parse(checkOut + "T00:00:00Z") - Date.parse(checkIn + "T00:00:00Z");
  return Math.round(ms / 86_400_000);
}

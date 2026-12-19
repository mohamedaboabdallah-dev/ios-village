import "server-only";
import { LocalProvider } from "./local";
import { HttpProvider } from "./http";
import type { BookingProvider } from "./types";

export * from "./types";

let provider: BookingProvider | undefined;

/** Picks the booking backend from env. Default: local (JSON file, pending requests). */
export function getBookingProvider(): BookingProvider {
  if (provider) return provider;
  const kind = process.env.BOOKING_PROVIDER ?? "local";
  if (kind === "http") {
    const url = process.env.BOOKING_API_URL;
    if (!url) throw new Error("BOOKING_PROVIDER=http needs BOOKING_API_URL");
    provider = new HttpProvider(url.replace(/\/$/, ""), process.env.BOOKING_API_KEY);
  } else {
    provider = new LocalProvider();
  }
  return provider;
}

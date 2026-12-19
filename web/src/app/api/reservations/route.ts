import { NextResponse } from "next/server";
import { BookingError, getBookingProvider, reservationInput } from "@/lib/booking";
import { notify } from "@/lib/notify";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = reservationInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check the form", fields: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  try {
    const reservation = await getBookingProvider().createReservation(parsed.data);
    await notify("reservation", reservation);
    return NextResponse.json({ reservation }, { status: 201 });
  } catch (e) {
    const status = e instanceof BookingError ? e.status : 500;
    const message = e instanceof BookingError ? e.message : "We couldn't place the reservation. Call us and we'll book it for you.";
    return NextResponse.json({ error: message }, { status });
  }
}

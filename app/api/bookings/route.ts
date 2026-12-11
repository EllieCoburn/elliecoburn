import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { offeringById } from "@/lib/content";
import { goldenSlot, isOpen, slotKeyFor } from "@/lib/availability";
import { schedule } from "@/lib/schedule";
import { store } from "@/lib/store";
import { stripe } from "@/lib/stripe";
import { notifyBooked, when } from "@/lib/notify";

export const dynamic = "force-dynamic";

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  // Honeypot: real people never see this field.
  if (clean(body.company)) return NextResponse.json({ ok: true });

  const o = offeringById(clean(body.offering));
  if (!o || o.bookable === false) return NextResponse.json({ error: "Please choose a session." }, { status: 400 });

  const sel = { date: clean(body.date, 10), time: clean(body.time, 5), dueMonth: clean(body.dueMonth, 7) };
  if (o.mode === "golden-hour" && sel.date) sel.time = goldenSlot(sel.date).time;

  const person = {
    firstName: clean(body.firstName, 80),
    lastName: clean(body.lastName, 80),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    location: clean(body.location, 200),
    notes: clean(body.notes, 4000),
  };
  if (!person.firstName || !person.lastName) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email))
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });

  if (!(await isOpen(o, sel)))
    return NextResponse.json({ error: "Someone just took that date. Please pick another.", taken: true }, { status: 409 });

  const s = stripe();
  const origin = process.env.SITE_URL || req.nextUrl.origin;
  const holdUntil = new Date(Date.now() + schedule.holdMinutes * 60000);

  const booking = await store().create({
    offeringId: o.id,
    date: o.mode === "due-date" ? null : sel.date,
    time: o.mode === "golden-hour" || o.mode === "daytime" ? sel.time : null,
    dueMonth: o.mode === "due-date" ? sel.dueMonth : null,
    slotKey: slotKeyFor(o, sel, crypto.randomUUID()),
    status: s ? "held" : "requested",
    holdExpiresAt: s ? holdUntil.toISOString() : null,
    ...person,
    retainerCents: o.retainer * 100,
    stripeSessionId: null,
  });
  if (!booking)
    return NextResponse.json({ error: "Someone just took that date. Please pick another.", taken: true }, { status: 409 });

  if (!s) {
    await notifyBooked(booking);
    return NextResponse.json({ redirect: `/book/confirmed?b=${booking.id}` });
  }

  try {
    const session = await s.checkout.sessions.create({
      mode: "payment",
      customer_email: person.email,
      client_reference_id: booking.id,
      metadata: { booking_id: booking.id },
      // Stripe's minimum expiry is 30 minutes; the hold matches it.
      expires_at: Math.floor(holdUntil.getTime() / 1000) + 60,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: o.retainer * 100,
            product_data: {
              name: `Retainer: ${o.name}`,
              description: `${when(booking)}. Applied to your collection total.`,
            },
          },
        },
      ],
      success_url: `${origin}/book/confirmed?b=${booking.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/book?session=${o.id}&released=${booking.id}`,
    });
    await store().update(booking.id, { stripeSessionId: session.id });
    return NextResponse.json({ redirect: session.url });
  } catch (err) {
    console.error(err);
    await store().update(booking.id, { status: "cancelled" });
    return NextResponse.json({ error: "Payment couldn't be started. Please try again in a moment." }, { status: 502 });
  }
}

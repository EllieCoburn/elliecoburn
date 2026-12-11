import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { confirmFromSession } from "@/lib/confirm";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !secret) return NextResponse.json({ error: "Not configured" }, { status: 501 });

  const sig = req.headers.get("stripe-signature") ?? "";
  let event;
  try {
    event = s.webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    await confirmFromSession(event.data.object.id);
  } else if (event.type === "checkout.session.expired") {
    const id = event.data.object.metadata?.booking_id;
    const b = id ? await store().get(id) : null;
    if (b && b.status === "held") await store().update(b.id, { status: "expired" });
  }
  return NextResponse.json({ received: true });
}

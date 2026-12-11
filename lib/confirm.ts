import "server-only";
import { stripe } from "./stripe";
import { store } from "./store";
import { notifyBooked } from "./notify";

/**
 * Marks a booking confirmed once Stripe says the retainer is paid.
 * Called from the webhook and from the confirmation page, whichever comes first.
 */
export async function confirmFromSession(sessionId: string) {
  const s = stripe();
  if (!s) return null;
  const session = await s.checkout.sessions.retrieve(sessionId);
  const id = session.metadata?.booking_id;
  if (!id || session.payment_status !== "paid") return null;
  const b = await store().get(id);
  if (!b) return null;
  // Paid after the hold lapsed still counts: the money is in, so the booking stands.
  if (await store().confirm(id, session.id)) await notifyBooked({ ...b, status: "confirmed" });
  return { ...b, status: "confirmed" as const };
}

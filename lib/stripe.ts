import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Null when no key is configured: bookings then go to Ellie as requests, unpaid. */
export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

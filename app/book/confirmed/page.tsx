import Link from "next/link";
import type { Metadata } from "next";
import { store } from "@/lib/store";
import { confirmFromSession } from "@/lib/confirm";
import { offeringById, usd } from "@/lib/content";
import { when } from "@/lib/notify";
import s from "./confirmed.module.css";

export const metadata: Metadata = { title: "Booked", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Confirmed({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const id = typeof sp.b === "string" ? sp.b : "";
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : "";

  if (sessionId) {
    try {
      await confirmFromSession(sessionId);
    } catch (e) {
      console.error(e);
    }
  }
  const b = /^[0-9a-f-]{36}$/i.test(id) ? await store().get(id) : null;
  const o = b ? offeringById(b.offeringId) : null;

  if (!b || !o) {
    return (
      <div className={`wrap ${s.page}`}>
        <h1 className="h2">We couldn&rsquo;t find that booking.</h1>
        <p className="prose">
          If you paid, you&rsquo;ll have a receipt from Stripe and Ellie has your booking.{" "}
          <Link href="/book" className="link">
            Back to booking
          </Link>
        </p>
      </div>
    );
  }

  const paid = b.status === "confirmed";
  const pending = b.status === "held";

  return (
    <div className={`wrap ${s.page}`}>
      <p className={`${s.kicker} small`}>{paid ? "Retainer received" : pending ? "Payment processing" : "Request sent"}</p>
      <h1 className="display">
        {paid ? `See you soon, ${b.firstName}.` : `Thank you, ${b.firstName}.`}
      </h1>

      <div className={s.grid}>
        <dl className={s.slip}>
          <div>
            <dt>Session</dt>
            <dd>{o.name}</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd>{when(b)}</dd>
          </div>
          <div>
            <dt>{paid ? "Paid today" : "Retainer"}</dt>
            <dd className="num">{usd(b.retainerCents / 100)}</dd>
          </div>
        </dl>

        <div className={`prose ${s.next}`}>
          <h2 className="h3">What happens next</h2>
          <ol>
            <li>
              {paid
                ? "A confirmation is on its way to "
                : "Ellie has your request and will reply to "}
              <strong>{b.email}</strong>.
            </li>
            <li>Ellie sends your contract and a short planning questionnaire. The date is yours once the contract is signed.</li>
            {o.mode === "golden-hour" && (
              <li>
                Plan to arrive a few minutes early. The light moves quickly in the last hour, and so do small children.
              </li>
            )}
            {o.mode === "due-date" && <li>From 38 weeks, Ellie&rsquo;s on call. You&rsquo;ll get her number for the go-time call.</li>}
          </ol>
          <p>
            <Link href="/stories" className="link">
              Look through some stories while you wait
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

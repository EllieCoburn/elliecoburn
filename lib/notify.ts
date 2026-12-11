import "server-only";
import { Booking } from "./store";
import { offeringById, usd } from "./content";
import { prettyDate, prettyMonth } from "./sun";

/**
 * Booking emails go through Resend (resend.com) when RESEND_API_KEY is set.
 * Without it they're written to the server log, which is fine for local work.
 */
async function send(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.info(`[mail skipped] to=${to} subject="${subject}"\n${text}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, reply_to: process.env.ELLIE_EMAIL || undefined }),
  });
  if (!res.ok) console.error("Mail failed", res.status, await res.text());
}

export function when(b: Booking) {
  const o = offeringById(b.offeringId);
  if (b.dueMonth) return `due ${prettyMonth(b.dueMonth)}`;
  if (!b.date) return "";
  const day = prettyDate(b.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  if (o?.mode === "event-date") return day;
  const [h, m] = (b.time ?? "00:00").split(":").map(Number);
  const t = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  return `${day} at ${t}`;
}

export async function notifyBooked(b: Booking) {
  const o = offeringById(b.offeringId);
  const name = o?.name ?? b.offeringId;
  const paid = b.status === "confirmed";
  const ellie = process.env.ELLIE_EMAIL;

  await send(
    b.email,
    paid ? `Your ${name} is booked` : `Ellie has your request for a ${name}`,
    [
      `Hi ${b.firstName},`,
      "",
      paid
        ? `Your ${name}, ${when(b)}, is held. Your ${usd(b.retainerCents / 100)} retainer has been received.`
        : `Thanks for your request for a ${name}, ${when(b)}. Ellie will write back to confirm.`,
      "",
      "Ellie will email your contract and a short planning questionnaire next. The date is yours once the contract is signed.",
      "",
      "Ellie Coburn Photography",
    ].join("\n"),
  );

  if (ellie)
    await send(
      ellie,
      `${paid ? "New booking" : "New request"}: ${name}, ${when(b)}`,
      [
        `${b.firstName} ${b.lastName} <${b.email}> ${b.phone}`,
        `${name}, ${when(b)}`,
        b.location && `Location: ${b.location}`,
        paid ? `Retainer paid: ${usd(b.retainerCents / 100)}` : "No retainer taken (online payments are off).",
        "",
        b.notes,
      ]
        .filter(Boolean)
        .join("\n"),
    );
}

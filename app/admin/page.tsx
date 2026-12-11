import { revalidatePath } from "next/cache";
import type { Metadata } from "next";
import { store, isLive } from "@/lib/store";
import { offeringById, usd } from "@/lib/content";
import { when } from "@/lib/notify";
import { todayInSD } from "@/lib/sun";
import s from "./admin.module.css";

export const metadata: Metadata = { title: "Bookings", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function addBlackout(form: FormData) {
  "use server";
  const date = String(form.get("date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  await store().addBlackout({ date, note: String(form.get("note") ?? "").slice(0, 120) });
  revalidatePath("/admin");
}

async function removeBlackout(form: FormData) {
  "use server";
  await store().removeBlackout(String(form.get("date") ?? ""));
  revalidatePath("/admin");
}

async function cancelBooking(form: FormData) {
  "use server";
  await store().update(String(form.get("id") ?? ""), { status: "cancelled" });
  revalidatePath("/admin");
}

const statusLabel: Record<string, string> = {
  confirmed: "Paid",
  requested: "Request",
  held: "At checkout",
  expired: "Lapsed",
  cancelled: "Cancelled",
};

export default async function Admin() {
  const [all, blackouts] = await Promise.all([store().all(), store().blackouts()]);
  const today = todayInSD();
  const sortKey = (d: string | null, m: string | null) => d ?? `${m}-99`;
  const upcoming = all
    .filter((b) => isLive(b) && sortKey(b.date, b.dueMonth) >= today.slice(0, 7))
    .sort((a, b) => sortKey(a.date, a.dueMonth).localeCompare(sortKey(b.date, b.dueMonth)));
  const recent = all.filter((b) => !isLive(b)).slice(0, 30);

  return (
    <div className={`wrap ${s.page}`}>
      <h1 className="h2">Bookings</h1>

      <section>
        <h2 className="h3">Coming up</h2>
        {upcoming.length ? (
          <table className={s.table}>
            <thead>
              <tr>
                <th>When</th>
                <th>Session</th>
                <th>Client</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {upcoming.map((b) => (
                <tr key={b.id}>
                  <td>{when(b)}</td>
                  <td>
                    {offeringById(b.offeringId)?.name}
                    {b.location && <div className="small muted">{b.location}</div>}
                  </td>
                  <td>
                    {b.firstName} {b.lastName}
                    <div className="small">
                      <a href={`mailto:${b.email}`}>{b.email}</a> {b.phone}
                    </div>
                    {b.notes && <div className="small muted">{b.notes}</div>}
                  </td>
                  <td>
                    {statusLabel[b.status]}
                    {b.status === "confirmed" && <div className="small muted num">{usd(b.retainerCents / 100)}</div>}
                  </td>
                  <td>
                    <form action={cancelBooking}>
                      <input type="hidden" name="id" value={b.id} />
                      <button className={s.small}>Cancel</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted">Nothing booked yet.</p>
        )}
        <p className="small muted">
          Cancelling here frees the date on the site. Refunds are made in the Stripe dashboard.
        </p>
      </section>

      <section>
        <h2 className="h3">Days off</h2>
        <p className="muted small">No sessions can be booked on these dates. Births are not affected.</p>
        <form action={addBlackout} className={s.inline}>
          <div className="field">
            <label htmlFor="bd">Date</label>
            <input id="bd" type="date" name="date" required min={today} />
          </div>
          <div className="field">
            <label htmlFor="bn">Note (only you see this)</label>
            <input id="bn" name="note" />
          </div>
          <button className="button">Block the day</button>
        </form>
        <ul role="list" className={s.blackouts}>
          {blackouts
            .filter((b) => b.date >= today)
            .map((b) => (
              <li key={b.date}>
                <span className="num">{b.date}</span> <span className="muted">{b.note}</span>
                <form action={removeBlackout}>
                  <input type="hidden" name="date" value={b.date} />
                  <button className={s.small}>Remove</button>
                </form>
              </li>
            ))}
        </ul>
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="h3">Lapsed and cancelled</h2>
          <ul role="list" className={s.blackouts}>
            {recent.map((b) => (
              <li key={b.id} className="small">
                {statusLabel[b.status]}: {offeringById(b.offeringId)?.name}, {when(b)}, {b.firstName} {b.lastName} (
                {b.email})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FamilyId, Offering } from "@/lib/content";
import s from "./BookingFlow.module.css";

type Slot = { time: string; label: string; sunset?: string };
type Day = { date: string; slots: Slot[] };
type MonthOpen = { month: string; remaining: number };

const usd = (n: number) => "$" + n.toLocaleString("en-US");
const fmtDate = (d: string, o: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) => {
  const [y, m, dd] = d.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { ...o, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, dd)));
};
const fmtMonth = (m: string, o: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" }) => {
  const [y, mm] = m.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { ...o, timeZone: "UTC" }).format(new Date(Date.UTC(y, mm - 1, 1)));
};
const shiftMonth = (m: string, n: number) => {
  const [y, mm] = m.split("-").map(Number);
  return new Date(Date.UTC(y, mm - 1 + n, 1)).toISOString().slice(0, 7);
};

const locationLabel: Record<Offering["mode"], string> = {
  "golden-hour": "Where are you thinking? A beach, a park, your neighborhood. Not sure is fine.",
  daytime: "Your neighborhood, or “the studio”",
  "due-date": "Where are you planning to give birth?",
  "event-date": "Venue, or the city it’s in",
};

type Props = {
  families: { id: FamilyId; name: string }[];
  offerings: Offering[];
  initial: { session?: string; date?: string; released?: string };
  today: string;
  payments: boolean;
};

export function BookingFlow({ families, offerings, initial, today, payments }: Props) {
  const start = offerings.find((o) => o.id === initial.session);
  const [family, setFamily] = useState<FamilyId>(start?.family ?? "family");
  const [offeringId, setOfferingId] = useState<string | null>(start?.id ?? null);
  const offering = offerings.find((o) => o.id === offeringId) ?? null;

  const validInitialDate = initial.date && /^\d{4}-\d{2}-\d{2}$/.test(initial.date) ? initial.date : undefined;
  const [month, setMonth] = useState((validInitialDate ?? today).slice(0, 7));
  const [days, setDays] = useState<Day[] | null>(null);
  const [months, setMonths] = useState<MonthOpen[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [dueMonth, setDueMonth] = useState<string | null>(null);
  const wantedDate = useRef(validInitialDate);
  const autoAdvanced = useRef(false);

  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", location: "", notes: "", company: "" });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [released, setReleased] = useState(Boolean(initial.released));

  const whenRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const uid = useId();

  // Someone came back from checkout without paying: free the date they were holding.
  useEffect(() => {
    if (initial.released) fetch(`/api/bookings/${encodeURIComponent(initial.released)}`, { method: "DELETE" }).catch(() => {});
  }, [initial.released]);

  // Keep the address bar shareable.
  useEffect(() => {
    const u = new URL(window.location.href);
    u.searchParams.delete("released");
    if (offeringId) u.searchParams.set("session", offeringId);
    else u.searchParams.delete("session");
    if (date) u.searchParams.set("date", date);
    else u.searchParams.delete("date");
    window.history.replaceState(null, "", u);
  }, [offeringId, date]);

  const load = useCallback(async () => {
    if (!offering) return;
    setLoading(true);
    try {
      if (offering.mode === "due-date") {
        const r = await fetch(`/api/availability?offering=${offering.id}`);
        const j = await r.json();
        setMonths(j.months ?? []);
      } else {
        const r = await fetch(`/api/availability?offering=${offering.id}&month=${month}`);
        const j = await r.json();
        const list: Day[] = j.days ?? [];
        // The rest of this month is often already full or too soon; jump ahead once.
        if (!list.length && !autoAdvanced.current && month === today.slice(0, 7)) {
          autoAdvanced.current = true;
          setMonth(shiftMonth(month, 1));
          return;
        }
        setDays(list);
        if (wantedDate.current) {
          const hit = list.find((d) => d.date === wantedDate.current);
          if (hit) {
            setDate(hit.date);
            if (offering.mode === "daytime") setTime(hit.slots[0]?.time ?? null);
          }
          wantedDate.current = undefined;
        }
      }
    } catch {
      setError("Availability couldn't be loaded. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, [offering, month, today]);

  useEffect(() => {
    load();
  }, [load]);

  const choose = (o: Offering) => {
    setOfferingId(o.id);
    setDate(null);
    setTime(null);
    setDueMonth(null);
    setDays(null);
    setMonths(null);
    setError(null);
    autoAdvanced.current = false;
    if (!wantedDate.current) setMonth(today.slice(0, 7));
    requestAnimationFrame(() => whenRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const selectedDay = days?.find((d) => d.date === date) ?? null;
  const selectedSlot =
    offering?.mode === "daytime" ? selectedDay?.slots.find((x) => x.time === time) : selectedDay?.slots[0];

  const whenChosen = offering
    ? offering.mode === "due-date"
      ? Boolean(dueMonth)
      : offering.mode === "daytime"
        ? Boolean(date && time)
        : Boolean(date)
    : false;

  useEffect(() => {
    if (whenChosen) requestAnimationFrame(() => detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    // Only when the choice first becomes complete.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whenChosen]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offering || !whenChosen) return;
    setSending(true);
    setError(null);
    try {
      const r = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offering: offering.id, date, time, dueMonth, ...form }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error ?? "Something went wrong. Please try again.");
        if (j.taken) {
          setDate(null);
          setTime(null);
          setDueMonth(null);
          load();
          whenRef.current?.scrollIntoView({ behavior: "smooth" });
        }
        setSending(false);
        return;
      }
      window.location.href = j.redirect;
    } catch {
      setError("The connection dropped. Please try again.");
      setSending(false);
    }
  };

  const grid = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells: (string | null)[] = Array(first).fill(null);
    for (let d = 1; d <= count; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);
    return cells;
  }, [month]);

  const open = new Set(days?.map((d) => d.date));
  const familyOfferings = offerings.filter((o) => o.family === family);
  const minMonth = today.slice(0, 7);

  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1 className="display">Book a session</h1>
        <p className="lede">
          Real dates, real times. Outdoor sessions start about an hour and a quarter before that evening&rsquo;s sunset.
        </p>
      </header>

      {released && (
        <p className={s.notice} role="status">
          Your payment wasn&rsquo;t finished, so nothing was booked and the date is open again.{" "}
          <button className={s.textButton} onClick={() => setReleased(false)}>
            Dismiss
          </button>
        </p>
      )}

      <div className={s.layout}>
        <form className={s.steps} onSubmit={submit} noValidate={false}>
          {/* 1 — what */}
          <section className={s.step} aria-labelledby={`${uid}-1`}>
            <h2 id={`${uid}-1`} className={s.stepHead}>
              <span className="num">1</span> What are we photographing?
            </h2>

            <div className={s.families} role="tablist" aria-label="Kind of session">
              {families.map((f) => (
                <button
                  type="button"
                  role="tab"
                  key={f.id}
                  aria-selected={family === f.id}
                  className={s.familyTab}
                  onClick={() => setFamily(f.id)}
                >
                  {f.name.replace(" stories", "").replace(", branding & the rest", " & more")}
                </button>
              ))}
            </div>

            <fieldset className={s.options}>
              <legend className="visually-hidden">Session</legend>
              {familyOfferings.map((o) => (
                <label key={o.id} className={s.option} data-on={offeringId === o.id}>
                  <input
                    type="radio"
                    name="offering"
                    value={o.id}
                    checked={offeringId === o.id}
                    onChange={() => choose(o)}
                  />
                  <span className={s.oName}>{o.name}</span>
                  <span className={`${s.oPrice} num`}>
                    {o.priceFrom && <span className="muted small">from </span>}
                    {usd(o.price)}
                  </span>
                  {o.note && <span className={`${s.oNote} small muted`}>{o.note}</span>}
                </label>
              ))}
            </fieldset>
          </section>

          {/* 2 — when */}
          <section ref={whenRef} className={s.step} aria-labelledby={`${uid}-2`} data-disabled={!offering}>
            <h2 id={`${uid}-2`} className={s.stepHead}>
              <span className="num">2</span> {offering?.mode === "due-date" ? "When are you due?" : "When?"}
            </h2>

            {!offering && <p className="muted">Choose a session first.</p>}

            {offering && offering.mode === "due-date" && (
              <div className={s.dueMonths}>
                {!months && <p className="muted">Checking…</p>}
                {months?.map((m) => (
                  <button
                    type="button"
                    key={m.month}
                    className={s.due}
                    disabled={m.remaining === 0}
                    aria-pressed={dueMonth === m.month}
                    onClick={() => setDueMonth(m.month)}
                  >
                    <span>{fmtMonth(m.month)}</span>
                    <span className="small muted num">
                      {m.remaining === 0 ? "Full" : m.remaining === 1 ? "1 spot left" : `${m.remaining} spots`}
                    </span>
                  </button>
                ))}
                <p className="small muted">
                  Ellie is on call from 38 to 42 weeks, and takes one or two births a month.
                </p>
              </div>
            )}

            {offering && offering.mode !== "due-date" && (
              <div className={s.calendar}>
                <div className={s.calHead}>
                  <button
                    type="button"
                    className={s.textButton}
                    onClick={() => setMonth(shiftMonth(month, -1))}
                    disabled={month <= minMonth}
                    aria-label="Previous month"
                  >
                    ← <span className={s.hideSm}>{fmtMonth(shiftMonth(month, -1), { month: "long" })}</span>
                  </button>
                  <p className={s.monthName} aria-live="polite">
                    {fmtMonth(month)}
                  </p>
                  <button
                    type="button"
                    className={s.textButton}
                    onClick={() => setMonth(shiftMonth(month, 1))}
                    aria-label="Next month"
                  >
                    <span className={s.hideSm}>{fmtMonth(shiftMonth(month, 1), { month: "long" })}</span> →
                  </button>
                </div>

                <div className={s.weekdays} aria-hidden="true">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>
                <div className={s.days} data-loading={loading}>
                  {grid.map((d, i) =>
                    d ? (
                      <button
                        type="button"
                        key={d}
                        className={`${s.day} num`}
                        disabled={!open.has(d)}
                        aria-pressed={date === d}
                        aria-label={`${fmtDate(d)}${open.has(d) ? ", open" : ", unavailable"}`}
                        onClick={() => {
                          setDate(d);
                          const day = days?.find((x) => x.date === d);
                          setTime(offering.mode === "daytime" ? (day?.slots[0]?.time ?? null) : null);
                        }}
                      >
                        {Number(d.slice(8))}
                      </button>
                    ) : (
                      <span key={`b${i}`} />
                    ),
                  )}
                </div>
                {days && !days.length && !loading && (
                  <p className="small muted">Nothing open this month. Try the next one.</p>
                )}

                {selectedDay && (
                  <div className={s.dayDetail} aria-live="polite">
                    <p className={s.dayName}>{fmtDate(selectedDay.date)}</p>
                    {offering.mode === "golden-hour" && selectedSlot && (
                      <p>
                        Your session starts at <strong className="num">{selectedSlot.label}</strong>. Sunset is at{" "}
                        <span className="num">{selectedSlot.sunset}</span>.
                      </p>
                    )}
                    {offering.mode === "daytime" && (
                      <div className={s.times} role="radiogroup" aria-label="Start time">
                        {selectedDay.slots.map((sl) => (
                          <button
                            type="button"
                            key={sl.time}
                            role="radio"
                            aria-checked={time === sl.time}
                            className={s.time}
                            onClick={() => setTime(sl.time)}
                          >
                            <span className="num">{sl.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {offering.mode === "event-date" && <p>Ellie is free that day.</p>}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 3 — who */}
          <section ref={detailsRef} className={s.step} aria-labelledby={`${uid}-3`} data-disabled={!whenChosen}>
            <h2 id={`${uid}-3`} className={s.stepHead}>
              <span className="num">3</span> About you
            </h2>
            <fieldset className={s.fields} disabled={!whenChosen}>
              <legend className="visually-hidden">Your details</legend>
              <div className="field">
                <label htmlFor={`${uid}-fn`}>First name</label>
                <input
                  id={`${uid}-fn`}
                  required
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor={`${uid}-ln`}>Last name</label>
                <input
                  id={`${uid}-ln`}
                  required
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor={`${uid}-em`}>Email</label>
                <input
                  id={`${uid}-em`}
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor={`${uid}-ph`}>
                  Phone <span className="muted">{offering?.mode === "due-date" ? "(for the on-call line)" : "(optional)"}</span>
                </label>
                <input
                  id={`${uid}-ph`}
                  type="tel"
                  required={offering?.mode === "due-date"}
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className={`field ${s.wide}`}>
                <label htmlFor={`${uid}-loc`}>{offering ? locationLabel[offering.mode] : "Location"}</label>
                <input
                  id={`${uid}-loc`}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className={`field ${s.wide}`}>
                <label htmlFor={`${uid}-nt`}>Who&rsquo;s coming, and anything Ellie should know</label>
                <textarea
                  id={`${uid}-nt`}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div className={s.trap} aria-hidden="true">
                <label>
                  Company
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                </label>
              </div>
            </fieldset>

            {error && (
              <p className={s.error} role="alert">
                {error}
              </p>
            )}

            {offering && whenChosen && (
              <p className={s.recap}>
                <strong>{offering.name}</strong>
                {", "}
                {offering.mode === "due-date" && dueMonth
                  ? `due ${fmtMonth(dueMonth)}`
                  : date && fmtDate(date, { weekday: "short", month: "short", day: "numeric" })}
                {selectedSlot && offering.mode !== "event-date" && ` at ${selectedSlot.label}`}
                <span className="muted">
                  {" · "}
                  {payments ? `${usd(offering.retainer)} today` : `${usd(offering.retainer)} retainer`}
                </span>
              </p>
            )}

            <div className={s.submitRow}>
              <button className="button" type="submit" disabled={!whenChosen || sending}>
                {sending
                  ? "One moment…"
                  : payments && offering
                    ? `Pay the ${usd(offering.retainer)} retainer`
                    : "Send my booking request"}
                {!sending && <span aria-hidden="true">→</span>}
              </button>
              <p className="small muted">
                {payments
                  ? "You'll pay securely through Stripe. Ellie then emails your contract and a planning questionnaire. The date is yours once the contract is signed."
                  : "Ellie will confirm by email, along with your contract and a planning questionnaire."}
              </p>
            </div>
          </section>
        </form>

        {/* The slip: what you're booking, always in view on wide screens. */}
        <aside className={s.slip} aria-label="Your booking">
          <p className={s.slipHead}>Your booking</p>
          <dl>
            <div>
              <dt>Session</dt>
              <dd>{offering?.name ?? <span className="muted">Not chosen yet</span>}</dd>
            </div>
            <div>
              <dt>{offering?.mode === "due-date" ? "Due" : "Date"}</dt>
              <dd>
                {offering?.mode === "due-date"
                  ? dueMonth
                    ? fmtMonth(dueMonth)
                    : <span className="muted">–</span>
                  : date
                    ? fmtDate(date, { weekday: "short", month: "long", day: "numeric", year: "numeric" })
                    : <span className="muted">–</span>}
              </dd>
            </div>
            {offering && (offering.mode === "golden-hour" || offering.mode === "daytime") && (
              <div>
                <dt>Starts</dt>
                <dd className="num">
                  {selectedSlot?.label ?? <span className="muted">–</span>}
                  {offering.mode === "golden-hour" && selectedSlot?.sunset && (
                    <span className="muted small"> · sunset {selectedSlot.sunset}</span>
                  )}
                </dd>
              </div>
            )}
            <div>
              <dt>Collection</dt>
              <dd className="num">
                {offering ? (
                  <>
                    {offering.priceFrom && "from "}
                    {usd(offering.price)}
                  </>
                ) : (
                  <span className="muted">–</span>
                )}
              </dd>
            </div>
            <div className={s.due2}>
              <dt>{payments ? "Due today" : "Retainer"}</dt>
              <dd className="num">{offering ? usd(offering.retainer) : "–"}</dd>
            </div>
          </dl>
          <p className="small muted">The retainer counts toward your collection total.</p>
        </aside>
      </div>
    </div>
  );
}

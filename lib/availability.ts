import "server-only";
import { Offering, offeringById } from "./content";
import { schedule } from "./schedule";
import { addDays, atLocal, clock, floor5, hm, sunsetFor, todayInSD, weekday } from "./sun";
import { Booking, store } from "./store";

export type Slot = { time: string; label: string; sunset?: string };
export type Day = { date: string; slots: Slot[] };
export type MonthOpen = { month: string; remaining: number };

const isWedding = (id: string) => id.startsWith("wedding-");

/** The single key a booking occupies. Used for the database's no-double-booking index. */
export function slotKeyFor(o: Offering, sel: { date?: string; time?: string; dueMonth?: string }, uid: string) {
  switch (o.mode) {
    case "golden-hour":
      return `${sel.date}:evening`;
    case "daytime":
      return `${sel.date}:${sel.time}`;
    case "event-date":
      return `${sel.date}:day`;
    case "due-date":
      // Births are capped per month, not per slot; each booking gets its own key.
      return `birth:${sel.dueMonth}:${uid}`;
  }
}

function goldenSlot(date: string): Slot {
  const sunset = sunsetFor(date);
  const start = floor5(new Date(sunset.getTime() - schedule.goldenHour.minutesBeforeSunset * 60000));
  return { time: hm(start), label: clock(start), sunset: clock(sunset) };
}

type Ctx = { bookings: Booking[]; blackout: Set<string> };

async function context(): Promise<Ctx> {
  const s = store();
  const [bookings, blackouts] = await Promise.all([s.active(), s.blackouts()]);
  return { bookings, blackout: new Set(blackouts.map((b) => b.date)) };
}

function daySlots(o: Offering, date: string, ctx: Ctx, now: Date): Slot[] {
  if (ctx.blackout.has(date)) return [];
  const onDay = ctx.bookings.filter((b) => b.date === date);
  // A wedding, elopement or homecoming takes the whole day.
  if (onDay.some((b) => b.slotKey.endsWith(":day"))) return [];
  const wd = weekday(date);

  if (o.mode === "golden-hour") {
    if (!(schedule.goldenHour.weekdays as readonly number[]).includes(wd)) return [];
    if (onDay.some((b) => b.slotKey.endsWith(":evening"))) return [];
    return [goldenSlot(date)];
  }
  if (o.mode === "daytime") {
    if (!(schedule.daytime.weekdays as readonly number[]).includes(wd)) return [];
    return schedule.daytime.times
      .filter((t) => !onDay.some((b) => b.time === t))
      .filter((t) => atLocal(date, t).getTime() > now.getTime())
      .map((t) => ({ time: t, label: clock(atLocal(date, t)) }));
  }
  if (o.mode === "event-date") {
    if (onDay.length) return [];
    if (isWedding(o.id)) {
      const month = date.slice(0, 7);
      const weddings = ctx.bookings.filter((b) => isWedding(b.offeringId) && b.date?.startsWith(month)).length;
      if (weddings >= schedule.weddingsPerMonth) return [];
    }
    return [{ time: "", label: "All day" }];
  }
  return [];
}

/** Open dates for an offering within a month (YYYY-MM). */
export async function openDays(offeringId: string, month: string, now = new Date()): Promise<Day[]> {
  const o = offeringById(offeringId);
  if (!o || o.mode === "due-date") return [];
  const ctx = await context();
  const today = todayInSD(now);
  const first = addDays(today, schedule.leadDays);
  const last = addDays(today, o.mode === "event-date" ? schedule.eventHorizonDays : schedule.horizonDays);
  const days: Day[] = [];
  for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) {
    if (d < first || d > last) continue;
    const slots = daySlots(o, d, ctx, now);
    if (slots.length) days.push({ date: d, slots });
  }
  return days;
}

/** Due months with space left (births). */
export async function openDueMonths(now = new Date()): Promise<MonthOpen[]> {
  const ctx = await context();
  const [y, m] = todayInSD(now).split("-").map(Number);
  const out: MonthOpen[] = [];
  for (let i = 0; i <= schedule.dueMonthsAhead; i++) {
    const t = new Date(Date.UTC(y, m - 1 + i, 1));
    const month = t.toISOString().slice(0, 7);
    const taken = ctx.bookings.filter((b) => b.dueMonth === month).length;
    out.push({ month, remaining: Math.max(0, schedule.birthsPerMonth - taken) });
  }
  return out;
}

/** Re-check a specific selection right before it's booked. */
export async function isOpen(o: Offering, sel: { date?: string; time?: string; dueMonth?: string }, now = new Date()) {
  if (o.mode === "due-date") {
    const months = await openDueMonths(now);
    return months.some((m) => m.month === sel.dueMonth && m.remaining > 0);
  }
  if (!sel.date || !/^\d{4}-\d{2}-\d{2}$/.test(sel.date)) return false;
  const days = await openDays(o.id, sel.date.slice(0, 7), now);
  const day = days.find((d) => d.date === sel.date);
  if (!day) return false;
  if (o.mode === "daytime") return day.slots.some((s) => s.time === sel.time);
  return true;
}

export { goldenSlot };

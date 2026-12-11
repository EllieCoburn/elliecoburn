import "server-only";
import { neon } from "@neondatabase/serverless";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export type BookingStatus = "held" | "requested" | "confirmed" | "expired" | "cancelled";

export type Booking = {
  id: string;
  createdAt: string;
  offeringId: string;
  date: string | null; // YYYY-MM-DD (sessions, events)
  time: string | null; // HH:MM local
  dueMonth: string | null; // YYYY-MM (births)
  slotKey: string; // uniqueness guard, e.g. "2026-05-02:evening"
  status: BookingStatus;
  holdExpiresAt: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  notes: string;
  retainerCents: number;
  stripeSessionId: string | null;
};

export type Blackout = { date: string; note: string };

export interface Store {
  active(): Promise<Booking[]>;
  all(): Promise<Booking[]>;
  get(id: string): Promise<Booking | null>;
  /** Returns null if the slot was taken in the meantime. */
  create(b: Omit<Booking, "id" | "createdAt">): Promise<Booking | null>;
  update(id: string, patch: Partial<Pick<Booking, "status" | "stripeSessionId" | "holdExpiresAt">>): Promise<void>;
  /** Flips a booking to confirmed. True only for the call that made the change. */
  confirm(id: string, stripeSessionId: string): Promise<boolean>;
  blackouts(): Promise<Blackout[]>;
  addBlackout(b: Blackout): Promise<void>;
  removeBlackout(date: string): Promise<void>;
}

const ACTIVE: BookingStatus[] = ["held", "requested", "confirmed"];
const isLive = (b: Booking, now = Date.now()) =>
  ACTIVE.includes(b.status) && !(b.status === "held" && b.holdExpiresAt && Date.parse(b.holdExpiresAt) < now);

/* ---------------- Postgres (Neon) ---------------- */

function pgStore(url: string): Store {
  const sql = neon(url);
  const row = (r: Record<string, unknown>): Booking => ({
    id: r.id as string,
    createdAt: new Date(r.created_at as string).toISOString(),
    offeringId: r.offering_id as string,
    date: (r.date as string) ?? null,
    time: (r.time as string) ?? null,
    dueMonth: (r.due_month as string) ?? null,
    slotKey: r.slot_key as string,
    status: r.status as BookingStatus,
    holdExpiresAt: r.hold_expires_at ? new Date(r.hold_expires_at as string).toISOString() : null,
    firstName: r.first_name as string,
    lastName: r.last_name as string,
    email: r.email as string,
    phone: (r.phone as string) ?? "",
    location: (r.location as string) ?? "",
    notes: (r.notes as string) ?? "",
    retainerCents: Number(r.retainer_cents),
    stripeSessionId: (r.stripe_session_id as string) ?? null,
  });
  const expireHolds = () =>
    sql`update bookings set status = 'expired' where status = 'held' and hold_expires_at < now()`;

  return {
    async active() {
      await expireHolds();
      const rows = await sql`select * from bookings where status in ('held','requested','confirmed')`;
      return rows.map(row);
    },
    async all() {
      await expireHolds();
      const rows = await sql`select * from bookings order by created_at desc limit 500`;
      return rows.map(row);
    },
    async get(id) {
      const rows = await sql`select * from bookings where id = ${id}`;
      return rows[0] ? row(rows[0]) : null;
    },
    async create(b) {
      await expireHolds();
      const rows = await sql`
        insert into bookings (offering_id, date, time, due_month, slot_key, status, hold_expires_at,
          first_name, last_name, email, phone, location, notes, retainer_cents, stripe_session_id)
        values (${b.offeringId}, ${b.date}, ${b.time}, ${b.dueMonth}, ${b.slotKey}, ${b.status}, ${b.holdExpiresAt},
          ${b.firstName}, ${b.lastName}, ${b.email}, ${b.phone}, ${b.location}, ${b.notes}, ${b.retainerCents}, ${b.stripeSessionId})
        on conflict do nothing
        returning *`;
      return rows[0] ? row(rows[0]) : null;
    },
    async update(id, patch) {
      if (patch.status) await sql`update bookings set status = ${patch.status} where id = ${id}`;
      if (patch.stripeSessionId !== undefined)
        await sql`update bookings set stripe_session_id = ${patch.stripeSessionId} where id = ${id}`;
      if (patch.holdExpiresAt !== undefined)
        await sql`update bookings set hold_expires_at = ${patch.holdExpiresAt} where id = ${id}`;
    },
    async confirm(id, sid) {
      const rows = await sql`update bookings set status = 'confirmed', stripe_session_id = ${sid}
        where id = ${id} and status <> 'confirmed' returning id`;
      return rows.length > 0;
    },
    async blackouts() {
      const rows = await sql`select date, note from blackouts order by date`;
      return rows.map((r) => ({ date: r.date as string, note: (r.note as string) ?? "" }));
    },
    async addBlackout(b) {
      await sql`insert into blackouts (date, note) values (${b.date}, ${b.note}) on conflict (date) do update set note = excluded.note`;
    },
    async removeBlackout(date) {
      await sql`delete from blackouts where date = ${date}`;
    },
  };
}

/* ---------------- Local JSON file (development only) ---------------- */

function fileStore(): Store {
  const file = path.join(process.cwd(), ".data", "store.json");
  type Shape = { bookings: Booking[]; blackouts: Blackout[] };
  const read = async (): Promise<Shape> => {
    try {
      return JSON.parse(await fs.readFile(file, "utf8"));
    } catch {
      return { bookings: [], blackouts: [] };
    }
  };
  const write = async (s: Shape) => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify(s, null, 2));
  };
  return {
    async active() {
      return (await read()).bookings.filter((b) => isLive(b));
    },
    async all() {
      return (await read()).bookings.slice().reverse();
    },
    async get(id) {
      return (await read()).bookings.find((b) => b.id === id) ?? null;
    },
    async create(b) {
      const s = await read();
      if (s.bookings.some((x) => isLive(x) && x.slotKey === b.slotKey)) return null;
      const full: Booking = { ...b, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      s.bookings.push(full);
      await write(s);
      return full;
    },
    async update(id, patch) {
      const s = await read();
      const b = s.bookings.find((x) => x.id === id);
      if (b) Object.assign(b, patch);
      await write(s);
    },
    async confirm(id, sid) {
      const s = await read();
      const b = s.bookings.find((x) => x.id === id);
      if (!b || b.status === "confirmed") return false;
      b.status = "confirmed";
      b.stripeSessionId = sid;
      await write(s);
      return true;
    },
    async blackouts() {
      return (await read()).blackouts.sort((a, b) => a.date.localeCompare(b.date));
    },
    async addBlackout(b) {
      const s = await read();
      s.blackouts = s.blackouts.filter((x) => x.date !== b.date).concat(b);
      await write(s);
    },
    async removeBlackout(date) {
      const s = await read();
      s.blackouts = s.blackouts.filter((x) => x.date !== date);
      await write(s);
    },
  };
}

let cached: Store | null = null;
export function store(): Store {
  if (cached) return cached;
  const url = process.env.DATABASE_URL;
  if (url) cached = pgStore(url);
  else if (process.env.NODE_ENV === "production" && process.env.VERCEL)
    throw new Error("DATABASE_URL is not set. Bookings need a database in production.");
  else cached = fileStore();
  return cached;
}

export { isLive };

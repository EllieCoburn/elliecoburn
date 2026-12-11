/**
 * Sunset for San Diego, from the standard sunrise equation (accurate to a minute or two).
 * No network calls: works the same on the server and in the browser.
 */

export const TZ = "America/Los_Angeles";
const LAT = 32.7157;
const LON = -117.1611;

const rad = Math.PI / 180;
const J2000 = 2451545;
const msToJ = (ms: number) => ms / 86400000 + 2440587.5;
const jToMs = (j: number) => (j - 2440587.5) * 86400000;

/** Sunset for a calendar date (YYYY-MM-DD, San Diego local), as a UTC Date. */
export function sunsetFor(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  // Solar noon in San Diego is roughly 20:00 UTC, so anchor there.
  const jd = msToJ(Date.UTC(y, m - 1, d, 20));
  const n = Math.round(jd - J2000 + 0.0008 - 0.5);
  const jStar = n - LON / 360;
  const M = (357.5291 + 0.98560028 * jStar) % 360;
  const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const lambda = (M + C + 180 + 102.9372) % 360;
  const jTransit = J2000 + jStar + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * lambda * rad);
  const sinDec = Math.sin(lambda * rad) * Math.sin(23.4397 * rad);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH = (Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * sinDec) / (Math.cos(LAT * rad) * cosDec);
  const H = Math.acos(cosH) / rad;
  return new Date(jToMs(jTransit + H / 360));
}

const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
const hmFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const ymdFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

/** "4:46 PM" -> "4:46 pm" */
export const clock = (d: Date) => timeFmt.format(d).replace(" AM", " am").replace(" PM", " pm");
/** "16:46" */
export const hm = (d: Date) => hmFmt.format(d);
/** Today's date in San Diego as YYYY-MM-DD. */
export const todayInSD = (now = new Date()) => ymdFmt.format(now);

/** Round a time down to the nearest 5 minutes. */
export const floor5 = (d: Date) => new Date(Math.floor(d.getTime() / 300000) * 300000);

/** Local "HH:MM" on a given San Diego date, converted to a UTC Date. */
export function atLocal(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  // Guess as if UTC, then correct by the zone offset at that instant.
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const offset = tzOffsetMinutes(new Date(guess));
  return new Date(guess - offset * 60000);
}

function tzOffsetMinutes(d: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUTC = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return (asUTC - Math.floor(d.getTime() / 60000) * 60000) / 60000;
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export const weekday = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

export function prettyDate(date: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function prettyMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
}

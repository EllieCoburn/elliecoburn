/**
 * Ellie's working rules. Change these, not the booking code.
 */
export const schedule = {
  /** Earliest bookable date is today + leadDays. */
  leadDays: 3,
  /** How far ahead sessions can be booked (weddings and births use their own horizons). */
  horizonDays: 180,
  eventHorizonDays: 730,
  dueMonthsAhead: 10,

  goldenHour: {
    /** Session start, counted back from that evening's sunset. */
    minutesBeforeSunset: 75,
    /** 0 = Sunday. Evenings Ellie takes outdoor sessions. */
    weekdays: [0, 1, 2, 3, 4, 5, 6],
  },

  daytime: {
    /** Start times for newborn, studio and branding sessions. */
    times: ["09:30", "13:00"],
    weekdays: [1, 2, 3, 4, 5, 6],
  },

  birthsPerMonth: 2,
  weddingsPerMonth: 1,

  /** Minutes a date stays held while someone is paying their retainer. */
  holdMinutes: 30,
} as const;

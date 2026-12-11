/**
 * Every collection, price and policy on the site comes from this file.
 * The booking flow reads the same entries, so a price changed here changes everywhere.
 *
 * Booking modes:
 *  - "golden-hour": outdoor sessions. One evening slot per day, timed to that day's sunset.
 *  - "daytime":     newborn, studio and branding sessions. Fixed daytime start times.
 *  - "due-date":    births. Client picks the month they're due; capped per month.
 *  - "event-date":  weddings, elopements, homecomings. Client picks the date of the event.
 */

export type BookingMode = "golden-hour" | "daytime" | "due-date" | "event-date";

export type Offering = {
  id: string;
  name: string;
  family: FamilyId;
  price: number;
  priceFrom?: boolean;
  /** Retainer charged online to hold the date, in dollars. */
  retainer: number;
  mode: BookingMode;
  /** Short, factual line used in the booking flow. */
  note?: string;
  bookable?: boolean;
};

export type FamilyId = "family" | "love" | "new-life" | "birth" | "wedding" | "other";

export const families: { id: FamilyId; name: string; href?: string }[] = [
  { id: "family", name: "Family stories" },
  { id: "new-life", name: "New life stories" },
  { id: "birth", name: "Birth stories", href: "/births" },
  { id: "love", name: "Love stories" },
  { id: "wedding", name: "Weddings & elopements", href: "/weddings" },
  { id: "other", name: "Studio, branding & the rest" },
];

export const offerings: Offering[] = [
  { id: "family", name: "Family Story", family: "family", price: 650, retainer: 150, mode: "golden-hour" },
  { id: "family-documentary", name: "Documentary Family Story", family: "family", price: 900, retainer: 200, mode: "golden-hour", note: "Less posing, more of your real evening together." },
  { id: "family-extended", name: "Extended Family Story", family: "family", price: 1100, retainer: 250, mode: "golden-hour", note: "Grandparents, cousins, everyone." },

  { id: "bump", name: "Bump Collection", family: "new-life", price: 500, retainer: 150, mode: "golden-hour", note: "Usually photographed between 32 and 34 weeks." },
  { id: "welcome-earthside", name: "Welcome Earthside Collection", family: "new-life", price: 650, retainer: 150, mode: "daytime" },
  { id: "newborn-lifestyle", name: "Lifestyle Newborn Collection", family: "new-life", price: 900, retainer: 200, mode: "daytime", note: "At home, in your baby's first weeks." },
  { id: "newborn-documentary", name: "Documentary Newborn Collection", family: "new-life", price: 1800, retainer: 400, mode: "daytime" },

  { id: "love", name: "Love Story", family: "love", price: 500, retainer: 150, mode: "golden-hour" },
  { id: "engagement", name: "Engagement Story", family: "love", price: 800, retainer: 200, mode: "golden-hour" },

  { id: "elopement", name: "Elopement", family: "wedding", price: 1800, priceFrom: true, retainer: 400, mode: "event-date" },
  { id: "wedding-first-bloom", name: "First Bloom", family: "wedding", price: 2600, retainer: 500, mode: "event-date", note: "4 hours of coverage" },
  { id: "wedding-classic-bloom", name: "Classic Bloom", family: "wedding", price: 3100, retainer: 500, mode: "event-date", note: "6 hours of coverage" },
  { id: "wedding-in-bloom", name: "In Bloom", family: "wedding", price: 3900, retainer: 500, mode: "event-date", note: "8 hours, with a second shooter" },
  { id: "wedding-full-bloom", name: "Full Bloom", family: "wedding", price: 4500, retainer: 500, mode: "event-date", note: "8 hours, second shooter, session credit" },
  { id: "wedding-superbloom", name: "Superbloom", family: "wedding", price: 5000, retainer: 500, mode: "event-date", note: "10 hours, four-week delivery" },

  { id: "birth-simply-earthside", name: "Simply Earthside", family: "birth", price: 2600, retainer: 500, mode: "due-date" },
  { id: "birth-welcome-earthside", name: "Welcome Earthside", family: "birth", price: 3000, retainer: 500, mode: "due-date", note: "Birth plus an at-home newborn session" },
  { id: "birth-superbloom", name: "Earthside Superbloom", family: "birth", price: 3600, retainer: 500, mode: "due-date", note: "Maternity, birth and newborn" },

  { id: "studio", name: "Indoor Studio Session", family: "other", price: 500, priceFrom: true, retainer: 150, mode: "daytime" },
  { id: "branding", name: "Branding Collection", family: "other", price: 500, priceFrom: true, retainer: 150, mode: "daytime" },
  { id: "cake-smash", name: "Cake Smash", family: "other", price: 400, retainer: 100, mode: "daytime" },
  { id: "headshots", name: "Headshots", family: "other", price: 250, priceFrom: true, retainer: 100, mode: "daytime" },
  { id: "senior", name: "Senior Portraits", family: "other", price: 500, priceFrom: true, retainer: 150, mode: "golden-hour" },
  { id: "homecoming", name: "Military Homecoming", family: "other", price: 500, retainer: 150, mode: "event-date" },
];

export const offeringById = (id: string) => offerings.find((o) => o.id === id);

export const aLaCarte = [
  { name: "Travel outside the complimentary radius", price: "$2 / mile" },
  { name: "Expedited gallery processing", price: "from $100" },
  { name: "An additional location", price: "$175" },
  { name: "An outfit change", price: "$25" },
  { name: "Additional images", price: "$10 each" },
];

export const usd = (n: number) => "$" + n.toLocaleString("en-US");

/* ---------- Births ---------- */

export const birthLocations = [
  "UCSD Hillcrest",
  "UCSD La Jolla",
  "Sharp Mary Birch",
  "Kaiser Permanente San Diego Medical Center",
  "Birth centers and home births within 35 miles of downtown (92101)",
];

export const birthCollections = [
  {
    id: "birth-simply-earthside",
    name: "Simply Earthside",
    price: 2600,
    summary:
      "Your labor and your baby's arrival, then ninety unhurried minutes afterward.",
    includes: [
      "Consultation and intake interview",
      "On call around the clock from 38 to 42 weeks",
      "Arrival once you're 5–7 cm, or within 60 minutes of your “go time” call",
      "90 minutes of photographs after birth",
      "150+ retouched images, delivered within 15 business days",
    ],
  },
  {
    id: "birth-welcome-earthside",
    name: "Welcome Earthside",
    price: 3000,
    summary:
      "The birth, two hours after, and a return visit at home before your baby is three weeks old.",
    includes: [
      "Consultation and intake interview",
      "On call around the clock from 38 to 42 weeks",
      "Arrival once you're 5–7 cm, or within 60 minutes of your “go time” call",
      "Two hours of photographs after birth",
      "Up to 15 preview images within 72 hours, for your announcement",
      "150+ retouched birth images within 15 business days",
      "A 45-minute newborn session at home within three weeks, with 75+ images",
    ],
  },
  {
    id: "birth-superbloom",
    name: "Earthside Superbloom",
    price: 3600,
    summary:
      "Three sessions in one: maternity at 32–34 weeks, the birth, and newborn at home.",
    includes: [
      "Consultation and intake interview",
      "A 45-minute maternity session anywhere in San Diego, at 32–34 weeks",
      "On call around the clock from 38 to 42 weeks",
      "Arrival once you're 5–7 cm, or within 60 minutes of your “go time” call",
      "Up to three hours of photographs after birth",
      "Up to 25 preview images within 72 hours",
      "300+ retouched birth images within 10 business days",
      "A 45-minute newborn session at home within three weeks, with 75+ images",
    ],
  },
];

export const birthFaq = [
  {
    q: "How far ahead should I book?",
    a: "As soon as you know you're expecting. Ellie takes one or two births a month, first come, first served. You're welcome to ask at any point, even the final week, but earlier is better.",
  },
  {
    q: "When will I get my photos?",
    a: "Your full album arrives within fifteen business days. Preview images come within 72 hours so you can share the news.",
  },
  {
    q: "How do I tell my birth team?",
    a: "Mention at a prenatal appointment that a birth photographer will be there. That's usually all it takes. If your hospital or midwife needs more, Ellie will sort out the details with you.",
  },
  {
    q: "What about a cesarean?",
    a: "Most San Diego hospitals don't allow a photographer in the operating room, so Ellie doesn't take planned cesarean births. A “welcoming baby” session in the hospital within the first 24–48 hours works well instead. If an unplanned cesarean happens, your partner can take Ellie's camera in with them after a one-minute lesson. Ellie edits whatever they capture. It's always optional.",
  },
  {
    q: "What does “on call” actually mean?",
    a: "From 38 to 42 weeks Ellie stays local. Your phone number and your partner's get a very loud ringtone that overrides do-not-disturb, and she can be with you within an hour of your call.",
  },
];

/* ---------- Weddings ---------- */

export const weddingCollections = [
  {
    id: "wedding-first-bloom",
    name: "First Bloom",
    price: 2600,
    includes: ["4 hours of coverage", "150+ retouched images", "Gallery within nine weeks"],
  },
  {
    id: "wedding-classic-bloom",
    name: "Classic Bloom",
    price: 3100,
    includes: ["6 hours of coverage", "250+ retouched images", "Gallery within nine weeks"],
  },
  {
    id: "wedding-in-bloom",
    name: "In Bloom",
    price: 3900,
    includes: ["8 hours of coverage", "4 hours of a second shooter", "350+ retouched images", "Gallery within nine weeks"],
  },
  {
    id: "wedding-full-bloom",
    name: "Full Bloom",
    price: 4500,
    includes: [
      "8 hours of coverage",
      "6 hours of a second shooter",
      "500+ retouched images",
      "A 90-minute session credit for an engagement, rehearsal dinner or day-after session (70+ images)",
      "Gallery within nine weeks",
    ],
  },
  {
    id: "wedding-superbloom",
    name: "Superbloom",
    price: 5000,
    includes: [
      "10 hours of coverage",
      "8 hours of a second shooter",
      "650+ retouched images",
      "A 120-minute session credit for a shower, engagement, rehearsal or day-after session (150+ images)",
      "Gallery within four weeks",
    ],
  },
];

export const weddingExtras = [
  { name: "An extra hour of coverage, with 70+ images", price: "$375" },
  { name: "45-minute engagement session, with 70+ images (with a wedding collection)", price: "$300" },
  { name: "An hour of second-shooter coverage", price: "$150" },
  { name: "Full gallery within two weeks", price: "$600" },
];

export const weddingTravel = [
  { place: "San Diego, within 45 miles of 92113", fee: "No fee" },
  { place: "Los Angeles", fee: "$175" },
  { place: "Mount Laguna", fee: "$175" },
  { place: "Julian", fee: "$175" },
  { place: "Santa Barbara", fee: "$300" },
  { place: "San Francisco", fee: "$500" },
];

export const weddingFaq = [
  {
    q: "How would you describe your editing?",
    a: "Warm, bright and true to the place. Ellie brings natural color forward so skin, sand and sunset look the way they felt, and keeps the edit consistent across the whole gallery so it holds up for decades.",
  },
  {
    q: "How do we reserve our date?",
    a: "Your date is held once the retainer is paid and the contract is signed. You can pay the retainer online when you book, and the contract follows by email.",
  },
  {
    q: "How far ahead should we book?",
    a: "Ellie photographs one wedding a month, so as early as you can. Late inquiries are welcome, and sometimes they work out.",
  },
  {
    q: "Is every photo retouched?",
    a: "Yes. Every delivered image is color corrected, exposure balanced and finished by hand, with selective black and white where it suits. You get the whole edited gallery to choose from.",
  },
  {
    q: "What if the day runs long?",
    a: "Ellie never packs up early, and she won't leave on the dot. At the end of your contracted time she'll ask whether you'd like her to stay. Extra time is billed at your contract rate in 30-minute increments.",
  },
  {
    q: "Can we print and share the images?",
    a: "Print them as often as you like and share them anywhere. Please don't sell them or re-edit them without written permission.",
  },
  {
    q: "Do you deliver RAW files?",
    a: "No. Every collection includes full-resolution downloads of the finished images. Unedited files aren't delivered, because each frame is shot with the final edit in mind.",
  },
];

export const site = {
  name: "Ellie Coburn Photography",
  since: 2013,
  instagram: "https://instagram.com/elliecoburnphotos",
  facebook: "https://facebook.com/elliecoburnphotography",
  pinterest: "https://www.pinterest.com/ellieannecoburn/",
};

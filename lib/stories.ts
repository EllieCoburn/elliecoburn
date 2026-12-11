import { photos, p, Photo } from "./photos";

export type Story = {
  slug: string;
  name: string;
  /** One line for the index. */
  line: string;
  /** A short paragraph for the gallery page. */
  intro: string;
  from: number;
  cover: Photo;
  gallery: Photo[];
  /** Where to read about collections for this kind of story. */
  more: { href: string; label: string };
  book: string; // offering id to preselect
};

const without = (list: Photo[], stems: string[]) => list.filter((x) => !stems.some((s) => x.src.endsWith(`/${s}.jpg`)));

export const stories: Story[] = [
  {
    slug: "birth",
    name: "Birth",
    line: "Labor and arrival, at home, in birth centers and four San Diego hospitals.",
    intro:
      "From five centimeters to the first hours earthside, photographed from the edge of the room. Ellie has been working alongside San Diego birth teams for more than a decade, and knows how to stay out of their way.",
    from: 2600,
    cover: p("birth-x02"),
    gallery: [...photos.birth.filter((x) => x.src.includes("-x")), ...photos.birth.filter((x) => !x.src.includes("-x"))],
    more: { href: "/births", label: "Birth collections and the on-call window" },
    book: "birth-simply-earthside",
  },
  {
    slug: "new-life",
    name: "New life",
    line: "The bump in its last weeks, then your newborn at home.",
    intro:
      "Maternity sessions in the hour before sunset, and newborn sessions at home in the first weeks, on your own sheets, in the nursery you put together.",
    from: 500,
    cover: p("maternity-025"),
    gallery: [...photos.newborn.slice(0, 10), ...photos.maternity, ...photos.newborn.slice(10)],
    more: { href: "/collections#new-life", label: "New life collections" },
    book: "newborn-lifestyle",
  },
  {
    slug: "family",
    name: "Family",
    line: "Beaches, bluffs and parks around San Diego in the last hour of light.",
    intro:
      "Most family stories happen at the beach about an hour before the sun goes down. Kids run, someone gets wet, and the light does a lot of the work.",
    from: 650,
    cover: p("family-extra-002"),
    gallery: [...photos.family, ...without(photos["family-extra"], ["family-extra-015", "family-extra-019"])],
    more: { href: "/collections#family", label: "Family collections" },
    book: "family",
  },
  {
    slug: "love",
    name: "Love",
    line: "Couples, engagements, and a few surprise proposals.",
    intro:
      "Anniversaries, engagements, just-because evenings, and more than one surprise proposal.",
    from: 500,
    cover: p("love-013"),
    gallery: photos.love,
    more: { href: "/collections#love", label: "Love story collections" },
    book: "love",
  },
  {
    slug: "weddings",
    name: "Weddings",
    line: "Weddings and elopements, one wedding a month.",
    intro:
      "Ellie takes one wedding a month, so each one gets her full attention, and every frame in your gallery is edited by hand.",
    from: 1800,
    cover: p("wedding-x33"),
    gallery: photos.wedding,
    more: { href: "/weddings", label: "Wedding collections and travel" },
    book: "wedding-classic-bloom",
  },
  {
    slug: "studio",
    name: "Studio",
    line: "A white room, a velvet chair, and whoever you bring.",
    intro:
      "Indoor sessions in a daylight studio. Good for cake smashes, first birthdays, and anyone who would rather skip the sand.",
    from: 400,
    cover: p("studio-001"),
    gallery: photos.studio,
    more: { href: "/collections#other", label: "Studio, cake smash and headshot pricing" },
    book: "studio",
  },
  {
    slug: "branding",
    name: "Branding",
    line: "Portraits for people who run their own thing.",
    intro:
      "Headshots and branding sessions in the studio or where you work, for people who need photographs that actually look like them.",
    from: 250,
    cover: p("branding-002"),
    gallery: photos.branding,
    more: { href: "/collections#other", label: "Branding and headshot pricing" },
    book: "branding",
  },
];

export const storyBySlug = (s: string) => stories.find((x) => x.slug === s);

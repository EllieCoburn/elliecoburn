import data from "./photos.json";

export type Photo = { src: string; w: number; h: number; color: string; alt: string };
type Raw = { src: string; w: number; h: number; color: string };

const categoryAlt: Record<string, string> = {
  birth: "A moment from a birth photographed by Ellie Coburn",
  family: "A San Diego family session by Ellie Coburn",
  "family-extra": "A San Diego family session by Ellie Coburn",
  love: "A couple photographed by Ellie Coburn",
  wedding: "A wedding photographed by Ellie Coburn",
  newborn: "A newborn session at home",
  maternity: "A maternity session",
  studio: "A studio session",
  branding: "A branding portrait",
  ellie: "Ellie Coburn",
};

/** Hand-written descriptions for images that carry a page. */
const alts: Record<string, string> = {
  "family-020": "A mother and father walk a toddler in a mint dress into the surf at dusk",
  "family-extra-002": "A mother laughs, holding hands with her young son below a sandstone bluff",
  "family-006": "Two sisters grin from their parents' laps, the parents' foreheads touching",
  "family-023": "A family wades into low tide, the youngest holding his mother's hand",
  "family-018": "Two brothers on a trail, the older one kissing the younger's cheek",
  "family-008": "A girl kisses her father's cheek in front of a white colonnade",
  "family-extra-018": "A father helps his son up a grassy bluff above the ocean at sunset",
  "family-extra-007": "A mother and her children together on the grass",
  "family-extra-001": "A small boy in his father's arms looks out past the camera",
  "love-012": "A couple embraces knee-deep in white water under a pink sky",
  "love-013": "A couple kisses at the waterline, her hand on his cheek",
  "love-015": "A couple stands close in the surf at dusk",
  "love-004": "Two men touch foreheads beside a sea cave lit by the setting sun",
  "love-034": "A man kneels to propose on a wide, empty beach",
  "maternity-025": "A pregnant woman in a sage dress stands in shallow water at sunset",
  "maternity-026": "A pregnant woman in a sage dress walks through the shallows",
  "maternity-028": "A pregnant woman in a white dress among tall cactus",
  "newborn-008": "New parents cradle their sleeping newborn between them",
  "newborn-001": "A newborn asleep on white sheets",
  "newborn-006": "A newborn in a crib on a leaf-print sheet",
  "newborn-013": "A mother kisses the top of her newborn's head",
  "birth-x02": "A partner leans over the edge of a birth pool during labor",
  "birth-x03": "A mother leans into her partner in the birth pool",
  "birth-002": "A partner leans over the birth pool, holding on through a contraction",
  "birth-003": "A water birth in black and white",
  "birth-011": "A mother holds her newborn against her chest in the birth pool",
  "birth-012": "A newborn's first moments, held above the water",
  "birth-021": "A newborn rests on a parent's chest moments after birth",
  "birth-026": "A father holds his newborn close in a hospital room",
  "birth-027": "A father lies beside his newborn in the hospital bed",
  "birth-020": "A newborn in black and white, minutes old",
  "wedding-x33": "A bride and groom on the sand, her train catching the late sun",
  "wedding-x09": "Two brides share a quiet moment under the trees, holding bouquets",
  "wedding-x23": "A bride and groom at the end of a pier over the bay",
  "wedding-x29": "A bride and groom share a moment by the marina",
  "wedding-x26": "A groom cups the bride's face in a warmly lit hallway",
  "wedding-x36": "Close on clasped hands and rings against a white gown",
  "wedding-x31": "A couple on a terrace above the coastline",
  "wedding-x15": "A bride holds an orange bouquet as her partner kisses her temple",
  "studio-001": "A mother and daughter in matching pink on a green velvet chair",
  "studio-018": "A baby grins on the floor of a bright white studio",
  "studio-024": "A mother and baby on a rust-colored sofa in the studio",
  "branding-002": "Two business partners on a green sofa against a terracotta wall",
  "branding-001": "A woman tosses a mirrored disco ball in the studio",
  "branding-021": "A woman seated on a curved rust sofa in a white studio",
  "ellie-x00": "Ellie Coburn in Joshua Tree, standing among the boulders",
};

const raw = data as Record<string, Raw[]>;

const named = (r: Raw): Photo => {
  const key = r.src.split("/").pop()!.replace(".jpg", "");
  const cat = r.src.split("/")[2];
  return { ...r, alt: alts[key] ?? categoryAlt[cat] ?? "Photograph by Ellie Coburn" };
};

export const photos: Record<string, Photo[]> = Object.fromEntries(
  Object.entries(raw).map(([k, list]) => [k, list.map(named)]),
);

const all = Object.values(photos).flat();

/** Look up a photo by its file stem, e.g. "family-020". */
export function p(key: string): Photo {
  const hit = all.find((x) => x.src.endsWith("/" + key + ".jpg"));
  if (!hit) throw new Error("Unknown photo " + key);
  return hit;
}

export const isPortrait = (x: Photo) => x.h > x.w;

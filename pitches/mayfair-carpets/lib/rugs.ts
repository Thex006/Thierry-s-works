/** Prices are the ones on the gallery's own website, read on 24 December 2026. */
export const ranges = [
  { name: "Persian Ispahan", from: 4500, to: 45000, pic: "kashan", text: "Wool on silk, tied as finely as a drawing. Many are signed pieces, from workshops such as Serafian and Hikmatnazad." },
  { name: "Old and antique", from: 4500, to: 65000, pic: "garden", text: "Old Ispahan, Kashan and Qashqai runners, and rare antique silk pieces." },
  { name: "Ziegler", from: 80, to: 1250, pic: "emperor", text: "Large, open patterns in soft colours, from small rugs to room size. Runners from £280." },
  { name: "Caucasian", from: 155, to: 6500, pic: "kazak", text: "Kazak, Shirvan, Chichi and flat-woven kelim. Bold shapes and strong reds and blues." },
  { name: "Turkish", from: 275, to: 800, pic: "ushak", text: "Art silk and wool, with medallions and floral borders." },
  { name: "Bokhara", from: 110, to: 775, pic: "bokhara", text: "Rows of rounded guls on deep red. There are 61 on the website." },
] as const;

/** The carpets a visitor can lay in the room, in the order the 3D scene knows them. */
export const lay = [["garden", "Garden"], ["kashan", "Silk Kashan"], ["emperor", "Emperor’s"], ["ushak", "Ushak"]] as const;

export type Use = "living" | "dining" | "hall";
const sizes = [[60, 90], [90, 150], [120, 180], [150, 240], [170, 240], [200, 300], [250, 350], [300, 400], [350, 500], [400, 600]] as const;
const runners = [[60, 200], [70, 250], [80, 300], [80, 400], [90, 500]] as const;

/** The biggest usual size that still leaves floor to see, or for a table the smallest that keeps the chairs on it. All in cm. */
export function best(use: Use, w: number, l: number) {
  const [a, b] = w < l ? [w, l] : [l, w];
  if (use === "dining") return sizes.find(([x, y]) => x >= a + 120 && y >= b + 120) ?? null;
  const gap = use === "hall" ? 10 : 30;
  return [...(use === "hall" ? runners : sizes)].reverse().find(([x, y]) => x <= a - 2 * gap && y <= b - 2 * gap) ?? null;
}

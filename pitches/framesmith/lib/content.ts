export const shop = {
  name: "Framesmith",
  email: "kb.fixaframe@gmail.com",
  phone: ["0207 370 4189", "tel:+442073704189"] as const,
  address: "324 Old Brompton Road, London SW5 9JH",
  map: "https://www.google.com/maps/search/?api=1&query=Framesmith+324+Old+Brompton+Road+London+SW5+9JH",
};

export const stops = [
  { title: "The corner gives it away", text: "Two cuts at 45 degrees, meeting without a gap. We've been making them in Earls Court for over 50 years." },
  { title: "Five layers, all yours to pick", text: "Moulding, glass, mount, picture, backing. Every frame is bespoke, so each layer is built around your piece." },
  { title: "Hold a corner to your picture", text: "Bring the artwork in and try samples against it. You'll know the right one when you see it." },
  { title: "Then hang it", text: "Quotes are free, and you don't need an appointment." },
];

/** x runs from the picture outwards, z from the wall towards you. One unit is 10 cm. */
export type Profile = [number, number][];
export type Finish = { id: string; name: string; tex?: "oak" | "walnut" | "mahogany" | "gold"; color: string; metal?: number; rough: number; profile: keyof typeof profiles; width: number };
export const profiles = {
  flat: [[0, 0.2], [0, 0.27], [0.03, 0.3], [0.055, 0.31], [0.29, 0.31], [0.308, 0.303], [0.32, 0.285], [0.32, 0], [0.07, 0], [0.07, 0.2]] as Profile,
  scoop: [[0, 0.16], [0, 0.2], [0.02, 0.22], [0.05, 0.22], [0.07, 0.205], [0.12, 0.2], [0.18, 0.215], [0.24, 0.26], [0.285, 0.33], [0.3, 0.355], [0.33, 0.372], [0.36, 0.365], [0.385, 0.34], [0.39, 0.3], [0.39, 0], [0.07, 0], [0.07, 0.16]] as Profile,
  round: [[0, 0.18], [0, 0.22], [0.012, 0.26], [0.04, 0.3], [0.08, 0.328], [0.13, 0.34], [0.18, 0.328], [0.22, 0.3], [0.248, 0.26], [0.26, 0.21], [0.26, 0], [0.06, 0], [0.06, 0.18]] as Profile,
  step: [[0, 0.16], [0, 0.2], [0.05, 0.2], [0.06, 0.21], [0.06, 0.255], [0.07, 0.265], [0.15, 0.265], [0.16, 0.275], [0.16, 0.335], [0.175, 0.35], [0.3, 0.35], [0.315, 0.335], [0.315, 0], [0.07, 0], [0.07, 0.16]] as Profile,
};
export const finishes: Finish[] = [
  { id: "oak", name: "Natural oak", tex: "oak", color: "#ffffff", rough: 0.62, profile: "flat", width: 3.2 },
  { id: "walnut", name: "Walnut", tex: "walnut", color: "#f2dcc6", rough: 0.5, profile: "round", width: 2.6 },
  { id: "black", name: "Black", color: "#191a1c", rough: 0.5, profile: "step", width: 3.1 },
  { id: "gold", name: "Gold leaf", tex: "gold", color: "#ffffff", metal: 1, rough: 1, profile: "scoop", width: 3.9 },
  { id: "white", name: "White", color: "#eceae5", rough: 0.6, profile: "flat", width: 3.2 },
  { id: "mahogany", name: "Mahogany", tex: "mahogany", color: "#ffffff", rough: 0.34, profile: "scoop", width: 3.9 },
];

export type Art = { id: string; name: string; by: string; src: string; ratio: number; w: number };
export const arts: Art[] = [
  { id: "wave", name: "The Great Wave", by: "Hokusai", src: "/art/wave.webp", ratio: 1.495, w: 38 },
  { id: "cypress", name: "Wheat Field with Cypresses", by: "Van Gogh", src: "/art/cypress.webp", ratio: 1.264, w: 60 },
  { id: "venice", name: "Venice", by: "Turner", src: "/art/venice.webp", ratio: 1.333, w: 50 },
  { id: "straw", name: "Self-Portrait with a Straw Hat", by: "Van Gogh", src: "/art/straw.webp", ratio: 0.793, w: 32 },
];
export const mounts = [
  { id: "none", name: "No mount", color: "" },
  { id: "white", name: "White", color: "#f4f3ef" },
  { id: "stone", name: "Stone", color: "#cfcbc2" },
  { id: "navy", name: "Navy", color: "#27344b" },
  { id: "black", name: "Black", color: "#202123" },
];
export const walls = [
  { id: "plaster", name: "Plaster", color: "#dcdbd8" },
  { id: "sage", name: "Sage", color: "#9aa694" },
  { id: "blue", name: "Blue", color: "#3f566b" },
  { id: "clay", name: "Clay", color: "#b0745c" },
];

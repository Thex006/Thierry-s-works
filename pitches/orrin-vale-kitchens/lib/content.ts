/** Orrin Vale Kitchens is a made-up brand. The phone number is from Ofcom's range for fiction, and .example addresses never deliver. */
export const studio = {
  name: "Orrin Vale Kitchens",
  email: "hello@orrinvale.example",
  phone: ["020 7946 0184", "tel:+442079460184"] as const,
  address: "The Showroom, London",
};

export const stops = [
  { tab: "Drawn", title: "First we draw your kitchen", text: "Kitchens designed, made and fitted by one small team, from a showroom in London." },
  { tab: "Detailed", title: "Then we settle every detail", text: "One designer sits down with you and works through the doors, the stone, the taps and where the plates go." },
  { tab: "Fitted", title: "Then we see it through", text: "The same designer orders it all, is there on fitting day, and comes back a month later to check every hinge." },
];

type Option = { id: string; name: string; swatch: string };
export const finishes: { key: "door" | "top" | "floor"; label: string; options: Option[] }[] = [
  { key: "door", label: "Doors", options: [
    { id: "oak", name: "Natural oak", swatch: "url(/look/s-oak.webp)" },
    { id: "ink", name: "Deep blue", swatch: "#2c426d" },
    { id: "sage", name: "Sage green", swatch: "#8ea487" },
    { id: "white", name: "Soft white", swatch: "#eceae5" },
  ] },
  { key: "top", label: "Stone", options: [
    { id: "white", name: "Pale stone", swatch: "url(/look/s-top-white.webp)" },
    { id: "green", name: "Green stone", swatch: "url(/look/s-top-green.webp)" },
    { id: "red", name: "Red stone", swatch: "url(/look/s-top-red.webp)" },
    { id: "black", name: "Black stone", swatch: "url(/look/s-top-black.webp)" },
  ] },
  { key: "floor", label: "Floor", options: [
    { id: "oak", name: "Oak herringbone", swatch: "url(/look/s-floor-oak.webp)" },
    { id: "check", name: "Chequered marble", swatch: "url(/look/s-floor-check.webp)" },
    { id: "stone", name: "Travertine", swatch: "url(/look/s-floor-stone.webp)" },
  ] },
];
export type Look = { door: string; top: string; floor: string };
export const nameOf = (l: Look) => finishes.map((f) => f.options.find((o) => o.id === l[f.key])!.name);

export const steps = [
  { title: "Come and talk", where: "Showroom", text: "Bring a photo of your kitchen and tell us what drives you mad about it." },
  { title: "Measure up", where: "Your home", text: "We measure the room to the millimetre, pipes and wonky walls included." },
  { title: "See it drawn", where: "Showroom", text: "You get a pencil drawing, a floor plan and one clear price." },
  { title: "Pick the details", where: "Showroom", text: "Doors, stone, floor, handles and taps, with real samples in your hands." },
  { title: "We make it", where: "Workshop", text: "Your cabinets are built to the drawing, and you can come and see them." },
  { title: "We fit it", where: "Your home", text: "Your designer is there on the first day and the last." },
];

export const mailto = (subject: string, body: string) => `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

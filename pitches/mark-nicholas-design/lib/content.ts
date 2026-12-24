export const studio = {
  name: "Mark Nicholas Design",
  email: "enquiries@marknicholasdesign.com",
  phone: ["020 7278 7573", "tel:+442072787573"] as const,
  address: "32-34 Penton Street, London N1 9QA",
  map: "https://www.google.com/maps/search/?api=1&query=Mark+Nicholas+Design+32-34+Penton+Street+London+N1+9QA",
};

export const stops = [
  { tab: "Drawn", title: "First we draw your kitchen", text: "Kitchens, bathrooms and whole homes, designed and installed from our showroom in Angel, Islington." },
  { tab: "Detailed", title: "Then we settle every detail", text: "You get one designer. They go through the products, the finishes and the small decisions with you at the studio." },
  { tab: "Fitted", title: "Then we see it through", text: "Your designer orders everything, helps oversee the installation, and stays on hand if you need more." },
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
  { title: "Come and talk", where: "Showroom", text: "Book a first meeting and tell us how you live, what you need and what you'd like to spend." },
  { title: "Write the brief", where: "Showroom", text: "Look through the products with the design team and agree what the room has to do." },
  { title: "Measure up", where: "Your home", text: "Your own designer can visit to survey the space. There is a charge for this one." },
  { title: "See it drawn", where: "Studio", text: "Your designer presents floor plans and sketches, then talks through products and details." },
  { title: "Order it", where: "Studio", text: "Once the design is final, your designer orders everything and has it shipped to the UK." },
  { title: "Fit it", where: "Your home", text: "They help oversee the installation, and stay on hand for whatever room comes next." },
];

export const mailto = (subject: string, body: string) => `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

// The site document: everything a customer's website is made of.
// Stored as jsonb in sites.doc (draft) and sites.published_doc (live copy).

export type FontId = "bricolage" | "fraunces" | "manrope" | "dmserif" | "syne" | "spacegrotesk" | "instrument";

export const FONTS: { id: FontId; label: string; cssVar: string }[] = [
  { id: "fraunces", label: "Fraunces", cssVar: "var(--f-fraunces)" },
  { id: "dmserif", label: "DM Serif Display", cssVar: "var(--f-dmserif)" },
  { id: "syne", label: "Syne", cssVar: "var(--f-syne)" },
  { id: "spacegrotesk", label: "Space Grotesk", cssVar: "var(--f-spacegrotesk)" },
  { id: "bricolage", label: "Bricolage Grotesque", cssVar: "var(--f-bricolage)" },
  { id: "manrope", label: "Manrope", cssVar: "var(--f-manrope)" },
  { id: "instrument", label: "Instrument Sans", cssVar: "var(--f-instrument)" },
];

export function fontVar(id: FontId): string {
  return FONTS.find((f) => f.id === id)?.cssVar ?? "var(--f-manrope)";
}

export type Theme = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  display: FontId;
  body: FontId;
  radius: "square" | "soft" | "round";
};

export type HeroSection = {
  id: string;
  type: "hero";
  variant: "split" | "full" | "stacked";
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  image: string;
};
export type IntroSection = { id: string; type: "intro"; flip: boolean; title: string; body: string; image: string };
export type ServicesSection = {
  id: string;
  type: "services";
  title: string;
  items: { name: string; detail: string; price: string }[];
};
export type GallerySection = { id: string; type: "gallery"; title: string; images: string[] };
export type QuoteSection = { id: string; type: "quote"; text: string; author: string };
export type StatsSection = { id: string; type: "stats"; items: { value: string; label: string }[] };
export type VisitSection = {
  id: string;
  type: "visit";
  title: string;
  address: string;
  email: string;
  hours: { days: string; time: string }[];
  image: string;
};
export type ContactSection = { id: string; type: "contact"; title: string; body: string };
export type CtaSection = { id: string; type: "cta"; title: string; body: string; cta: string };

export type Section =
  | HeroSection
  | IntroSection
  | ServicesSection
  | GallerySection
  | QuoteSection
  | StatsSection
  | VisitSection
  | ContactSection
  | CtaSection;

export type SectionType = Section["type"];

export type SiteDoc = {
  brand: string;
  navCta: string;
  theme: Theme;
  sections: Section[];
  footer: string;
};

export const SECTION_LABELS: Record<SectionType, string> = {
  hero: "Hero",
  intro: "Story with photo",
  services: "Services and prices",
  gallery: "Photo gallery",
  quote: "Big quote",
  stats: "Numbers",
  visit: "Opening hours and address",
  contact: "Contact form",
  cta: "Call to action",
};

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function blankSection(type: SectionType, photos: string[]): Section {
  const p = (i: number) => photos[i % Math.max(photos.length, 1)] ?? "/photos/owner-1.jpg";
  switch (type) {
    case "hero":
      return { id: uid(), type, variant: "split", eyebrow: "New here", title: "Say what you do in one line", body: "Add a sentence that tells a visitor why they should pick you.", cta: "Get in touch", image: p(0) };
    case "intro":
      return { id: uid(), type, flip: false, title: "How we started", body: "Tell the story behind the business. Who runs it, what you care about, and what a first visit feels like.", image: p(1) };
    case "services":
      return { id: uid(), type, title: "What we offer", items: [{ name: "First service", detail: "A short line about it", price: "€20" }, { name: "Second service", detail: "A short line about it", price: "€35" }, { name: "Third service", detail: "A short line about it", price: "€50" }] };
    case "gallery":
      return { id: uid(), type, title: "A look inside", images: [p(0), p(1), p(2), p(3)] };
    case "quote":
      return { id: uid(), type, text: "Write the one thing you want every visitor to remember", author: "The owner" };
    case "stats":
      return { id: uid(), type, items: [{ value: "12", label: "Years open" }, { value: "6", label: "People on the team" }, { value: "7", label: "Days a week" }] };
    case "visit":
      return { id: uid(), type, title: "Come and see us", address: "Your street, your district", email: "hello@yourbusiness.example", hours: [{ days: "Mon to Fri", time: "9:00 to 18:00" }, { days: "Sat", time: "10:00 to 14:00" }], image: p(2) };
    case "contact":
      return { id: uid(), type, title: "Send us a message", body: "We reply within one working day." };
    case "cta":
      return { id: uid(), type, title: "Ready when you are", body: "Book, order or just say hello.", cta: "Get started" };
  }
}

// Set a value deep in the doc by path, returning a new doc (immutable).
export function setIn<T>(obj: T, path: (string | number)[], value: unknown): T {
  if (path.length === 0) return value as T;
  const [k, ...rest] = path;
  const src = obj as unknown as Record<string | number, unknown>;
  const copy = (Array.isArray(obj) ? [...(obj as unknown[])] : { ...(obj as object) }) as Record<string | number, unknown>;
  copy[k] = setIn(src[k], rest, value);
  return copy as unknown as T;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "site";
}

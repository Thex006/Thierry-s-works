import type { SiteDoc } from "./site";

export type Template = {
  id: string;
  name: string;
  niche: string;
  summary: string;
  photos: string[];
  doc: SiteDoc;
};

const ph = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `/photos/${prefix}-${i + 1}.jpg`);

export const TEMPLATES: Template[] = [
  {
    id: "crumb",
    name: "Crumb and Rye",
    niche: "Bakery and cafe",
    summary: "Warm serif type, a bread counter hero and a daily bake list with prices",
    photos: ph("bakery", 7),
    doc: {
      brand: "Crumb and Rye",
      navCta: "Order for pickup",
      footer: "Crumb and Rye bakery. Baked before sunrise, gone by four.",
      theme: { bg: "#F6EFE4", surface: "#EADFCC", text: "#2A1E14", muted: "#7A6652", accent: "#B4532A", onAccent: "#FFF8EE", display: "fraunces", body: "manrope", radius: "soft" },
      sections: [
        { id: "h1", type: "hero", variant: "split", eyebrow: "Sourdough bakery in Rose Lane", title: "Bread worth getting up early for", body: "Slow fermented loaves, laminated pastry and proper coffee. Baked every morning from five, on the corner of Rose Lane.", cta: "See today's bake", image: "/photos/bakery-1.jpg" },
        { id: "s1", type: "services", title: "Today's bake", items: [
          { name: "Country sourdough", detail: "48 hour ferment, dark crust, open crumb", price: "€6.50" },
          { name: "Butter croissant", detail: "French butter, laminated by hand", price: "€3.20" },
          { name: "Rye and caraway", detail: "Dense, sour, keeps for a week", price: "€7.00" },
          { name: "Cardamom bun", detail: "Our Saturday favourite, every day", price: "€3.80" },
        ] },
        { id: "i1", type: "intro", flip: false, title: "Two ovens, one rule", body: "Nothing leaves the bakery that we would not eat ourselves. We mill part of our rye in house, shape every loaf by hand and sell out most afternoons, so come early.", image: "/photos/bakery-2.jpg" },
        { id: "g1", type: "gallery", title: "From the counter", images: ["/photos/bakery-6.jpg", "/photos/bakery-3.jpg", "/photos/bakery-4.jpg", "/photos/bakery-7.jpg"] },
        { id: "q1", type: "quote", text: "Good bread takes time, so we start before the city wakes up", author: "Head baker" },
        { id: "v1", type: "visit", title: "Find the bakery", address: "Rose Lane, Old Town", email: "hello@crumbandrye.example", hours: [{ days: "Tue to Fri", time: "7:00 to 16:00" }, { days: "Sat and Sun", time: "8:00 to 14:00" }, { days: "Mon", time: "Closed" }], image: "/photos/bakery-5.jpg" },
        { id: "c1", type: "contact", title: "Big order or a birthday cake", body: "Tell us what you need and the date. We confirm by the next morning." },
      ],
    },
  },
  {
    id: "fade",
    name: "Fade District",
    niche: "Barbershop",
    summary: "Dark, loud display type, a price list up front and walk in hours",
    photos: ph("barber", 6),
    doc: {
      brand: "Fade District",
      navCta: "Book a chair",
      footer: "Fade District barbers. Walk ins welcome, bookings preferred.",
      theme: { bg: "#121212", surface: "#1E1E1E", text: "#F2EEE8", muted: "#9C958C", accent: "#D9A441", onAccent: "#121212", display: "syne", body: "spacegrotesk", radius: "square" },
      sections: [
        { id: "h1", type: "hero", variant: "full", eyebrow: "Barbers on Mill Street", title: "Sharp cuts, no small talk required", body: "Skin fades, beard work and hot towel shaves by barbers who have been doing this for years.", cta: "Book a chair", image: "/photos/barber-1.jpg" },
        { id: "s1", type: "services", title: "Prices", items: [
          { name: "Skin fade", detail: "Clipper and scissor finish, 40 minutes", price: "€28" },
          { name: "Classic cut", detail: "Scissor cut and style", price: "€24" },
          { name: "Beard sculpt", detail: "Shape, line up and hot towel", price: "€18" },
          { name: "Cut and beard", detail: "The full reset", price: "€40" },
          { name: "Kids cut", detail: "Under twelve", price: "€16" },
        ] },
        { id: "g1", type: "gallery", title: "In the chair", images: ["/photos/barber-2.jpg", "/photos/barber-4.jpg", "/photos/barber-6.jpg", "/photos/barber-3.jpg"] },
        { id: "st", type: "stats", items: [{ value: "4", label: "Chairs" }, { value: "6", label: "Days a week" }, { value: "40", label: "Minutes a fade" }] },
        { id: "i1", type: "intro", flip: true, title: "Old shop, new tools", body: "Leather chairs, straight razors and the best clippers we can buy. Book online or walk in and grab a coffee while you wait.", image: "/photos/barber-5.jpg" },
        { id: "v1", type: "visit", title: "Pull up a chair", address: "Mill Street, Riverside", email: "chair@fadedistrict.example", hours: [{ days: "Mon to Fri", time: "10:00 to 20:00" }, { days: "Sat", time: "9:00 to 17:00" }, { days: "Sun", time: "Closed" }], image: "/photos/barber-1.jpg" },
        { id: "c1", type: "contact", title: "Ask us anything", body: "Group bookings, weddings or a question about your hair. We answer the same day." },
      ],
    },
  },
  {
    id: "hale",
    name: "Hale Studio",
    niche: "Architect and interiors",
    summary: "Quiet white space, big photographs and a portfolio grid",
    photos: ph("arch", 6),
    doc: {
      brand: "Hale Studio",
      navCta: "Start a project",
      footer: "Hale Studio, architecture and interiors.",
      theme: { bg: "#FAFAF8", surface: "#EFEEEA", text: "#161616", muted: "#6E6C66", accent: "#161616", onAccent: "#FAFAF8", display: "instrument", body: "instrument", radius: "square" },
      sections: [
        { id: "h1", type: "hero", variant: "stacked", eyebrow: "Architecture and interiors", title: "Calm houses for busy lives", body: "We design homes and small workplaces with daylight, honest materials and room to breathe.", cta: "See the work", image: "/photos/arch-1.jpg" },
        { id: "g1", type: "gallery", title: "Selected work", images: ["/photos/arch-2.jpg", "/photos/arch-4.jpg", "/photos/arch-5.jpg", "/photos/arch-6.jpg"] },
        { id: "i1", type: "intro", flip: false, title: "Small studio, close attention", body: "Every project is led by a founding architect from the first sketch to the last handover. We take on a few projects a year so each one gets the time it needs.", image: "/photos/arch-3.jpg" },
        { id: "s1", type: "services", title: "How we work", items: [
          { name: "Feasibility", detail: "Site visit, brief and a first massing study", price: "From €1,800" },
          { name: "Full design", detail: "Planning drawings through to technical design", price: "Quoted" },
          { name: "Interiors", detail: "Layouts, joinery, lighting and finishes", price: "Quoted" },
        ] },
        { id: "q1", type: "quote", text: "A good room is one you stop noticing and start living in", author: "Founding architect" },
        { id: "c1", type: "contact", title: "Tell us about your project", body: "Share the site, the brief and a rough budget. We reply within two working days." },
      ],
    },
  },
  {
    id: "still",
    name: "Still Pilates",
    niche: "Pilates and yoga studio",
    summary: "Soft clay tones, class timetable, intro offer and booking",
    photos: ph("yoga", 6),
    doc: {
      brand: "Still Pilates",
      navCta: "Book a class",
      footer: "Still Pilates. Reformer and mat classes.",
      theme: { bg: "#EFE8E1", surface: "#E3D8CD", text: "#33291F", muted: "#86776A", accent: "#8C6A55", onAccent: "#FBF6F1", display: "dmserif", body: "manrope", radius: "round" },
      sections: [
        { id: "h1", type: "hero", variant: "split", eyebrow: "Reformer studio in Linden Park", title: "Stronger, slower, steadier", body: "Small reformer classes with no more than eight people, so every instructor sees every rep.", cta: "Try a first class", image: "/photos/yoga-1.jpg" },
        { id: "st", type: "stats", items: [{ value: "8", label: "People per class" }, { value: "50", label: "Minutes a session" }, { value: "3", label: "Levels" }] },
        { id: "s1", type: "services", title: "Classes and passes", items: [
          { name: "First class", detail: "Your intro session, any level", price: "€15" },
          { name: "Drop in", detail: "One reformer class", price: "€26" },
          { name: "Ten class pass", detail: "Valid for three months", price: "€220" },
          { name: "Private session", detail: "One to one with an instructor", price: "€65" },
        ] },
        { id: "i1", type: "intro", flip: true, title: "A studio that feels like a breath out", body: "Natural light, warm wood and machines that are serviced every month. Arrive ten minutes early, leave your phone in the cubby and take an hour for yourself.", image: "/photos/yoga-4.jpg" },
        { id: "g1", type: "gallery", title: "The studio", images: ["/photos/yoga-2.jpg", "/photos/yoga-5.jpg", "/photos/yoga-6.jpg", "/photos/yoga-3.jpg"] },
        { id: "v1", type: "visit", title: "Class times", address: "Linden Park, North Quarter", email: "studio@stillpilates.example", hours: [{ days: "Mon to Fri", time: "7:00 to 21:00" }, { days: "Sat and Sun", time: "8:00 to 13:00" }], image: "/photos/yoga-4.jpg" },
        { id: "cta", type: "cta", title: "Your first class is €15", body: "Bring water and grip socks. We handle the rest.", cta: "Book your first class" },
      ],
    },
  },
  {
    id: "wildstem",
    name: "Wild Stem",
    niche: "Florist",
    summary: "Bright and playful, seasonal bouquets and same day delivery",
    photos: ph("florist", 6),
    doc: {
      brand: "Wild Stem",
      navCta: "Order flowers",
      footer: "Wild Stem flowers. Seasonal, local, wrapped with care.",
      theme: { bg: "#FFF4F1", surface: "#FBE1DA", text: "#2B1A1C", muted: "#8E6E70", accent: "#E0485F", onAccent: "#FFFFFF", display: "bricolage", body: "manrope", radius: "round" },
      sections: [
        { id: "h1", type: "hero", variant: "split", eyebrow: "Flower shop on Market Row", title: "Flowers that look picked this morning", body: "Because they were. Seasonal bouquets wrapped to order, delivered across the city the same day.", cta: "Choose a bouquet", image: "/photos/florist-4.jpg" },
        { id: "s1", type: "services", title: "This week's bunches", items: [
          { name: "The market bunch", detail: "Whatever is best this week", price: "€35" },
          { name: "Peony season", detail: "Blush peonies and greenery", price: "€55" },
          { name: "Big and wild", detail: "Generous, loose and tall", price: "€75" },
          { name: "Same day delivery", detail: "Order before 13:00", price: "€8" },
        ] },
        { id: "g1", type: "gallery", title: "Fresh in the shop", images: ["/photos/florist-2.jpg", "/photos/florist-3.jpg", "/photos/florist-6.jpg", "/photos/florist-5.jpg"] },
        { id: "i1", type: "intro", flip: false, title: "Grown close, picked late", body: "We buy from growers within a few hours of the city whenever the season allows, and we never use floral foam.", image: "/photos/florist-1.jpg" },
        { id: "v1", type: "visit", title: "Visit the shop", address: "Market Row, Old Town", email: "petals@wildstem.example", hours: [{ days: "Mon to Sat", time: "9:00 to 18:00" }, { days: "Sun", time: "10:00 to 14:00" }], image: "/photos/florist-5.jpg" },
        { id: "c1", type: "contact", title: "Weddings and events", body: "Tell us the date, the venue and the feeling you want. We send ideas and a quote." },
      ],
    },
  },
  {
    id: "clearview",
    name: "Clearview Dental",
    niche: "Dental clinic",
    summary: "Clean and reassuring, treatments with prices and a booking form",
    photos: ph("dental", 6),
    doc: {
      brand: "Clearview Dental",
      navCta: "Book a check up",
      footer: "Clearview Dental clinic.",
      theme: { bg: "#F3F8F8", surface: "#E1EEEE", text: "#0F2A2E", muted: "#5B7477", accent: "#0F7C80", onAccent: "#FFFFFF", display: "manrope", body: "manrope", radius: "soft" },
      sections: [
        { id: "h1", type: "hero", variant: "split", eyebrow: "Family dentist in Harbour Square", title: "A dentist you will not dread visiting", body: "Gentle check ups, clear prices before any treatment and appointments that start on time.", cta: "Book a check up", image: "/photos/dental-2.jpg" },
        { id: "s1", type: "services", title: "Treatments", items: [
          { name: "Check up and clean", detail: "Exam, x ray if needed, hygiene clean", price: "€75" },
          { name: "White filling", detail: "Tooth coloured composite", price: "From €90" },
          { name: "Whitening", detail: "Take home trays, two weeks", price: "€290" },
          { name: "Emergency visit", detail: "Same day, pain relief first", price: "€60" },
        ] },
        { id: "i1", type: "intro", flip: true, title: "Calm by design", body: "Quiet rooms, ceiling screens and a dentist who explains every step before it happens. Nervous patients are welcome to bring someone along.", image: "/photos/dental-1.jpg" },
        { id: "st", type: "stats", items: [{ value: "3", label: "Treatment rooms" }, { value: "6", label: "Days a week" }, { value: "0", label: "Surprise bills" }] },
        { id: "g1", type: "gallery", title: "Inside the clinic", images: ["/photos/dental-4.jpg", "/photos/dental-5.jpg", "/photos/dental-6.jpg", "/photos/dental-3.jpg"] },
        { id: "v1", type: "visit", title: "Opening hours", address: "Harbour Square, Waterfront", email: "care@clearview.example", hours: [{ days: "Mon to Thu", time: "8:00 to 19:00" }, { days: "Fri", time: "8:00 to 16:00" }, { days: "Sat", time: "9:00 to 13:00" }], image: "/photos/dental-4.jpg" },
        { id: "c1", type: "contact", title: "Request an appointment", body: "Tell us when suits you and we confirm a time by phone or email." },
      ],
    },
  },
];

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export const ALL_PHOTOS: string[] = TEMPLATES.flatMap((t) => t.photos).concat(
  Array.from({ length: 10 }, (_, i) => `/photos/owner-${i + 1}.jpg`),
);

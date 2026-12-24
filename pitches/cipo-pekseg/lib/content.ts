export const shop = {
  address: "1223 Budapest, Kapu utca 4.",
  map: "https://www.google.com/maps/search/?api=1&query=Cip%C3%B3+P%C3%A9ks%C3%A9g+1223+Budapest+Kapu+utca+4",
  email: "cipokft1985@gmail.com",
  phones: [["06 1 424 5467", "tel:+3614245467"], ["06 20 557 6373", "tel:+36205576373"]] as const,
};

export const stops = [
  { title: "Kenyérből is van vagy tizenöt féle", text: "Paraszt cipó, kocsmakenyér, Tétényi rozsos. Szeletelve és csomagolva is visszük, ha úgy kéri." },
  { title: "Zsemle minden méretben", text: "Tökmagos, sokmagos, korpás, vizes. A harminc grammos császárzsemlétől a százgrammosig." },
  { title: "Reggelre leveles is kell", text: "Croissant, túrós táska, meggyes papucs, kakaós csiga. Éjjel is, nappal is sütjük." },
  { title: "Legkésőbb 24 óra, és ott van", text: "Hat teherautóval járjuk egész Budapestet, ünnepnapokon is." },
];

export type BreadId = "cipo" | "rozs" | "vekni" | "magvas" | "tok" | "bagel" | "bagett" | "vizes" | "taska" | "mak" | "croissant";
/** Names and weights as listed on cipopekseg.hu. `g` is the size the planner counts with. */
export const products: { id: BreadId; name: string; size: string; g: number }[] = [
  { id: "cipo", name: "Paraszt cipó", size: "1000 g", g: 1000 },
  { id: "rozs", name: "Tétényi rozsos kenyér", size: "400 g", g: 400 },
  { id: "bagett", name: "Baguette", size: "250, 350, 500 g", g: 250 },
  { id: "croissant", name: "Croissant, töltve is", size: "100–120 g", g: 110 },
  { id: "tok", name: "Sió tökmagos zsemle", size: "50, 80 g", g: 80 },
  { id: "taska", name: "Túrós táska", size: "100–120 g", g: 110 },
  { id: "vizes", name: "Vizes zsemle", size: "50, 100 g", g: 50 },
  { id: "bagel", name: "Bagel, tökmagos vagy sima", size: "100 g", g: 100 },
  { id: "mak", name: "Rigó, mákkal szórt", size: "100 g", g: 100 },
  { id: "vekni", name: "Ciabatta", size: "100–120 g", g: 110 },
  { id: "magvas", name: "Sokmagos zsemle, ReForma", size: "Teljes kiőrlésű", g: 60 },
];
export const byId = Object.fromEntries(products.map((p) => [p.id, p])) as Record<BreadId, (typeof products)[number]>;

/** Our own rule of thumb for the demo: grams of loaf, or pieces, for each guest. */
export const places: { id: string; name: string; who: string; start: number; need: [BreadId, "g" | "db", number][] }[] = [
  { id: "hotel", name: "Szállodai reggeli", who: "vendég", start: 80, need: [["cipo", "g", 50], ["vizes", "db", 1], ["croissant", "db", 0.5], ["taska", "db", 0.25]] },
  { id: "suli", name: "Iskola, óvoda", who: "gyerek", start: 180, need: [["cipo", "g", 45], ["tok", "db", 0.5], ["vizes", "db", 0.5]] },
  { id: "etterem", name: "Étterem, menza", who: "vendég", start: 120, need: [["rozs", "g", 40], ["bagett", "g", 60], ["vekni", "db", 0.2]] },
  { id: "buli", name: "Rendezvény", who: "vendég", start: 60, need: [["bagett", "g", 70], ["mak", "db", 0.4], ["bagel", "db", 0.4], ["croissant", "db", 0.4]] },
];
export function plan(id: string, people: number): [BreadId, number][] {
  return places.find((p) => p.id === id)!.need.map(([b, u, n]) => [b, Math.max(1, Math.ceil((people * n) / (u === "g" ? byId[b].g : 1)))]);
}
export const hu = (n: number) => n.toLocaleString("hu-HU");

export type Kind = "golden" | "jonagold" | "idared" | "gala";
export const kinds: { id: Kind; name: string; words: string; ground: string }[] = [
  { id: "idared", name: "Idared", words: "Piros, savanykás, és hónapokig eláll.", ground: "#cddd94" },
  { id: "jonagold", name: "Jonagold", words: "A golden és a jonatán gyermeke: nagy szemű, édes-savanykás.", ground: "#b9d9c4" },
  { id: "golden", name: "Golden", words: "Sárga héjú, mézédes, lédús.", ground: "#a9c78b" },
  { id: "gala", name: "Gála", words: "Csíkos, ropogós, édes. A négy közül ez érik a legkorábban.", ground: "#dbe0a6" },
];
/** Golden shares the scanned shape of the jonagold, with its own skin. */
export const shapeOf = (k: Kind) => (k === "golden" ? "jonagold" : k);

export const mail = "szatmarkert@t-online.hu";
export const TRUCK = 24;
export const months = ["január", "február", "március", "április", "május", "június", "július", "augusztus", "szeptember", "október", "november", "december"];
export const tonnes = (n: number) => n.toLocaleString("hu-HU").replace(/^(\d)(\d{3})$/, "$1 $2");

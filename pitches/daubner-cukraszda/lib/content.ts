export const shop = {
  email: "rendeles@daubnercukraszda.hu",
  address: "1025 Budapest, Szépvölgyi út 50.",
  phones: [["+36 20 329 8952", "tel:+36203298952"], ["+36 20 329 8950", "tel:+36203298950"]] as const,
};

export const stops = [
  { title: "Egy szelet Nosztalgia", text: "Dobos módra: vékony piskótalapok, csokoládékrém, karamellás tető." },
  { title: "Rétegről rétegre", text: "Piskóta, krém, piskóta, krém. És még egyszer, mert úgy az igazi." },
  { title: "Roppan a teteje", text: "Karamellel bevont piskótaszeletek, legyezőben, csokoládérózsákon." },
  { title: "Nyolc vagy tizenhat szelet", text: "Kilója 7600 Ft. Nyolc szelet kb. 6800 Ft, tizenhat szelet kb. 12 900 Ft." },
];

export type Taste = "csokis" | "gyumolcsos" | "klasszikus";
export const tastes: [Taste | "mind", string][] = [["mind", "Mindegy, csak torta legyen"], ["csokis", "Csokis"], ["gyumolcsos", "Gyümölcsös"], ["klasszikus", "Klasszikus"]];
/** id, name, price per kilo, price of the 8 slice cake, slices in the big cake, its price */
export const cakes: { id: string; name: string; kg: number; small: number; bigN: number; big: number; taste: Taste[] }[] = [
  { id: "nosztalgia", name: "Nosztalgia torta", kg: 7600, small: 6800, bigN: 16, big: 12900, taste: ["klasszikus", "csokis"] },
  { id: "malnas-csokimousse", name: "Málnás csokimousse-torta", kg: 8650, small: 6900, bigN: 14, big: 13000, taste: ["csokis", "gyumolcsos"] },
  { id: "madartej", name: "Madártej torta", kg: 7950, small: 6000, bigN: 12, big: 11100, taste: ["klasszikus"] },
  { id: "sacher", name: "Sacher torta", kg: 7300, small: 5500, bigN: 14, big: 10200, taste: ["klasszikus", "csokis"] },
  { id: "szedres-sarlott", name: "Szedres sarlott torta", kg: 6400, small: 6400, bigN: 16, big: 12800, taste: ["gyumolcsos"] },
  { id: "pisztacias-csokimousse", name: "Pisztáciás csokimousse-torta", kg: 9050, small: 7200, bigN: 14, big: 13600, taste: ["csokis"] },
  { id: "malnas-madartej", name: "Málnás madártej torta", kg: 8150, small: 7300, bigN: 12, big: 13900, taste: ["gyumolcsos"] },
  { id: "eszty", name: "Eszty torta", kg: 7050, small: 8500, bigN: 16, big: 15500, taste: ["klasszikus"] },
  { id: "csokolade", name: "Csokoládétorta", kg: 7800, small: 7000, bigN: 16, big: 12900, taste: ["csokis"] },
  { id: "afonyas-rigo", name: "Áfonyás rigótorta", kg: 7650, small: 6900, bigN: 16, big: 14500, taste: ["gyumolcsos", "csokis"] },
  { id: "oroszkrem", name: "Oroszkrém torta", kg: 6050, small: 6100, bigN: 16, big: 12100, taste: ["klasszikus"] },
  { id: "narancsos-truffel", name: "Narancsos trüffeltorta", kg: 7850, small: 5900, bigN: 16, big: 11000, taste: ["csokis", "gyumolcsos"] },
  { id: "malnas-turo", name: "Málnás túrótorta", kg: 6950, small: 7000, bigN: 14, big: 14600, taste: ["gyumolcsos"] },
  { id: "triplacsokolade", name: "Triplacsokoládé torta", kg: 7650, small: 7300, bigN: 16, big: 14200, taste: ["csokis"] },
  { id: "e80", name: "E-80 torta", kg: 8500, small: 6800, bigN: 16, big: 12800, taste: ["csokis"] },
];

export const pogacsa: [string, string, number][] = [
  ["tokmagos", "Tökmagos nagy pogácsa", 5000], ["gouda", "Kis gouda sajtos pogácsa", 5800], ["burgonyas", "Burgonyás nagy pogácsa", 4900], ["sajtos", "Sajtos pogácsa", 5100],
  ["hazmester", "Házmester stangli", 4600], ["masni", "Sajtos masni", 5900], ["juhturos", "Juhtúrós kis pogácsa napraforgómaggal", 5600], ["papucs", "Szilvás papucs", 5000],
];
export const slices: [string, string, number][] = [
  ["francia", "Házi francia szelet", 950], ["sima", "Házi sima szelet", 690], ["afonyas", "Áfonyás rigókocka", 1100], ["rizses", "Málnás rizsszelet", 1050], ["kokuszos", "Kókuszos szelet", 690],
  ["tiramisu", "Tiramisu szelet", 990], ["puncs", "Rumos puncsszelet", 700], ["vaniliakocka", "Málnás vaníliakocka", 940], ["mokka", "Roppanós mandulás mokka szelet", 1160],
];
export const ft = (n: number) => `${n.toLocaleString("hu-HU").replace(/\s/g, "\u00a0")}\u00a0Ft`;

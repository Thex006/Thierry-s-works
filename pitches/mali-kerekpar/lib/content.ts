export const shop = {
  address: "1037 Budapest, Bécsi út 250-254., Börze kereskedőház",
  map: "https://www.google.com/maps/search/?api=1&query=1037+Budapest+B%C3%A9csi+%C3%BAt+250",
  phones: [["+36 20 250 0697", "tel:+36202500697"], ["+36 20 938 8102", "tel:+36209388102"]],
  email: "kisker@mali.hu",
} as const;

export const stops = [
  { title: "Fék, ami tényleg fog", text: "Hidraulikus tárcsafék jár a Mamuthoz, a Viperhez, a Mambához és a Skyhoz is." },
  { title: "Magura gyári szerviz", text: "A garanciális féket legfeljebb 48 óra alatt megjavítjuk vagy kicseréljük." },
  { title: "Bármilyen bringáról", text: "Nem kell, hogy Mali legyen. Külön vett fékszettel is jöhetsz, ha az EU-ban vetted és megvan a blokk." },
  { title: "Összerakva szebb", text: "Válaszd ki, merre mész, és megmutatjuk, melyik Mali való alád." },
];

export type Cat = "hegyi" | "orszaguti" | "varosi" | "noi" | "gyerek";
export type Bike = { id: string; name: string; cat: Cat; img: string; photo?: boolean; line: string; spec: string; sizes?: number[]; unit?: "″" | " cm" };
export const bikes: Bike[] = [
  { id: "mamut", name: "Mamut", cat: "hegyi", img: "mamut", photo: true, line: "Fatbike hóra, homokra, sárra", spec: "Shimano MT200 hidraulikus tárcsafék, 3×8 fokozat", sizes: [18], unit: "″" },
  { id: "viper", name: "Viper 29″", cat: "hegyi", img: "viper", photo: true, line: "Ha komolyodik a montizás", spec: "Shimano MT200 hidraulikus tárcsafék, 80 mm villa", sizes: [18, 20], unit: "″" },
  { id: "mamba", name: "Mamba 29″", cat: "hegyi", img: "mamba", line: "A hegyi család csúcsa", spec: "Suntour XCM 100 mm, Shimano Deore hátsó váltó", sizes: [18], unit: "″" },
  { id: "piton", name: "Piton 26″", cat: "hegyi", img: "piton", line: "Útitárs egy kalandos hétvégére", spec: "Tárcsafék elöl és hátul, 3×7 fokozat", sizes: [15, 17], unit: "″" },
  { id: "phoenix", name: "Phoenix", cat: "orszaguti", img: "phoenix", photo: true, line: "Karbon az első csavarig", spec: "980 g karbonváz, 360 g villa, Shimano 105" },
  { id: "revolution", name: "Revolution", cat: "orszaguti", img: "revolution", line: "Aszfaltra termett", spec: "Full karbon aero villa" },
  { id: "sparrow", name: "Sparrow", cat: "orszaguti", img: "sparrow", line: "Első országútinak", spec: "11,8 kg, 2×7 fokozat, kényelmes kormány", sizes: [52], unit: " cm" },
  { id: "sky", name: "Sky", cat: "varosi", img: "sky", line: "Gyors, könnyű, megfizethető", spec: "Shimano hidraulikus tárcsafék, 3×8 fokozat", sizes: [48], unit: " cm" },
  { id: "pure", name: "Pure fekete", cat: "varosi", img: "pure", line: "Városba, hétvégén túrára", spec: "Alumínium váz, 28 mm gumi, 3×8 fokozat", sizes: [52], unit: " cm" },
  { id: "purew", name: "Pure fehér", cat: "varosi", img: "purew", line: "Sallang nélkül", spec: "Alumínium váz, 28 mm gumi, 3×8 fokozat", sizes: [56], unit: " cm" },
  { id: "janice", name: "Janice 26″", cat: "noi", img: "janice", line: "Női vázzal, tárcsafékkel", spec: "80 mm villa, 3×7 fokozat", sizes: [15], unit: "″" },
  { id: "camel", name: "Camel", cat: "noi", img: "camel", line: "Agyváltó, agydinamó, csomagtartó", spec: "Shimano Nexus, alacsony átlépés", sizes: [48], unit: " cm" },
  { id: "pitonlady", name: "Piton Junior Lady", cat: "gyerek", img: "piton-lady", line: "26-os kerék, kicsi váz", spec: "Már 69 cm belső lábhossztól", sizes: [13], unit: "″" },
  { id: "pitonjr", name: "Piton Junior", cat: "gyerek", img: "piton-jr", line: "26-os kerék, kicsi váz", spec: "Már 69 cm belső lábhossztól", sizes: [13], unit: "″" },
  { id: "challenge", name: "Challenge 24″", cat: "gyerek", img: "challenge", line: "Állja a sarat", spec: "Alumínium váz, tárcsafék, 14,5 kg" },
  { id: "master", name: "Master 20″", cat: "gyerek", img: "master", line: "Az első váltós", spec: "7 fokozat, tárcsafék, 11,8 kg" },
  { id: "160", name: "Mali 160", cat: "gyerek", img: "160t", photo: true, line: "4-5 éves kortól", spec: "Magnézium és alu váz, 7,8 kg" },
  { id: "140", name: "Mali 140", cat: "gyerek", img: "140z", photo: true, line: "3-4 éves kortól", spec: "Magnézium és alu váz, 7,5 kg" },
];
export const cats: [Cat | "mind", string][] = [["mind", "Mind"], ["hegyi", "Hegyi"], ["orszaguti", "Országúti"], ["varosi", "Városi"], ["noi", "Női"], ["gyerek", "Gyerek"]];
export const src = (b: Bike) => `/bringa/${b.img}.webp`;
export const sizeText = (b: Bike) => (b.sizes ? b.sizes.map((s) => `${s}${b.unit}`).join(", ") : "");

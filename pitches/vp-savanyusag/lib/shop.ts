/** Everything here comes from the company's own public website (vpsavanyusag.hu), read on 25 December 2026. */
export const PHONE = "06 30 950 9492", TEL = "tel:+36309509492", MAIL = "vpsavanyusag@vpsavanyusag.hu", ADDRESS = "1152 Budapest, Mátyás utca 27.";

export type Jar = { id: string; name: string; how: string; hot?: true };
export const JARS: Jar[] = [
  { id: "kovaszos", name: "Kovászos uborka", how: "Fűszer, rozsliszt és sós lé. A többit a tejsavas erjedés végzi." },
  { id: "kaposzta", name: "Savanyított káposzta", how: "2–3 milliméteres szálak, rétegenként 3% só, aztán taposás, míg a saját leve el nem lepi." },
  { id: "cekla", name: "Cékla saláta", how: "Főzés után kézzel tisztítjuk. A lébe frissen reszelt torma és őrölt kömény kerül." },
  { id: "alma", name: "Csípős ecetes almapaprika", how: "Vastag húsú, élénksárga paprika, kézzel válogatva, fűszerfészekre rakva.", hot: true },
  { id: "csemege", name: "Csemege ízesítésű uborka", how: "Csak a 6–9 centis uborka jó hozzá. Kefével mossuk, aztán megszurkáljuk." },
  { id: "vegyes", name: "Vágott vegyes savanyúság", how: "Uborka, paprika, dinnye, paradicsom, hagyma és káposzta, kézzel összekeverve. Édes vagy csípős." },
  { id: "karfiol", name: "Ecetes karfiol", how: "Egész fejben érik a lében. Rózsákra csak csomagolás előtt bontjuk." },
  { id: "toltott", name: "Káposztával töltött paprika", how: "Lesavanyított almapaprika, kicsumázva, édes fehér káposztával megtöltve.", hot: true },
  { id: "ecetes", name: "Ecetes (vizes) uborka", how: "9–12 centis uborka, a tartály alján fűszer, főként kapor." },
  { id: "gyufa", name: "Gyufa- és cseresznyepaprika", how: "Kicsi, csípős, és legfeljebb egytizede pirosodik.", hot: true },
  { id: "dinnye", name: "Ecetes kis dinnye", how: "Rögtön a lébe öntjük, hogy ne ütődjön meg." },
  { id: "hagyma", name: "Ecetes gyöngyhagyma", how: "Főzzük, hámozzuk, aztán hordóban, csemege lében pihen." },
];

/** Our own suggestions, not the company's. */
export const DISHES: { id: string; name: string; fits: string[] }[] = [
  { id: "porkolt", name: "Pörkölt", fits: ["kovaszos", "csemege", "vegyes", "alma"] },
  { id: "hurka", name: "Hurka, kolbász", fits: ["kaposzta", "cekla", "ecetes", "gyufa"] },
  { id: "toltott", name: "Töltött káposzta", fits: ["kaposzta", "toltott", "alma"] },
  { id: "rantott", name: "Rántott hús", fits: ["csemege", "vegyes", "dinnye", "cekla"] },
  { id: "babgulyas", name: "Babgulyás", fits: ["gyufa", "alma", "toltott", "hagyma"] },
  { id: "hidegtal", name: "Hidegtál", fits: ["hagyma", "karfiol", "dinnye", "csemege"] },
];

/** Days until it is ready: the shortest and the longest time the company gives. */
export const WAITS = [
  { id: "cekla", name: "Cékla saláta", from: 2, to: 2, say: "körülbelül 2 nap" },
  { id: "vegyes", name: "Vágott vegyes", from: 2, to: 3, say: "2–3 nap" },
  { id: "kovaszos", name: "Kovászos uborka", from: 7, to: 21, say: "1–3 hét, a hőmérséklettől függ" },
  { id: "alma", name: "Almapaprika", from: 21, to: 28, say: "3–4 hét" },
];

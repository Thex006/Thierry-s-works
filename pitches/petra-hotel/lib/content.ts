export const hotel = {
  phone: "+36 20 514 8944",
  tel: "tel:+36205148944",
  email: "info@hotelpetra.hu",
  address: "4400 Nyíregyháza, Szarvas utca 95.",
};

export const stops = [
  { title: "Nincs két egyforma", text: "Mind a 11 szoba más. Légkondi, saját fürdőszoba, wifi, tévé és hűtő mindegyikben van." },
  { title: "Csendes érkezés", text: "Nyugodt környék, zárt parkoló biztonsági kamerával. A parkolásért nem kell külön fizetni." },
  { title: "Reggel svédasztal", text: "A svédasztalos reggelit a szoba ára már tartalmazza." },
  { title: "Megérkezett", text: "Szobáját 14 órától foglalhatja el, távozáskor pedig 10 óráig ráér." },
];

export const rooms = [
  { id: "egyagyas", name: "Egyágyas", text: "Saját fürdőszobával, egy vendégnek.", max: 1 },
  { id: "standard", name: "Standard, 2 személyes", text: "17 és 28 m² között, franciaággyal vagy két külön ággyal.", max: 2 },
  { id: "akadalymentes", name: "Kétágyas, részben akadálymentes", text: "Két 90 × 200-as ágy, mozgáskorlátozott vendégeknek kialakítva. A hotel bejárata akadálymentes.", max: 2 },
  { id: "csaladi", name: "Családi, 4 személyes", text: "17 és 28 m² között, négy vendégnek.", max: 4 },
  { id: "apartman", name: "Tetőtéri családi apartman", text: "Külön konyhával, a ház tetején.", max: 4 },
];

export const inRoom = ["Egyénileg szabályozható légkondi", "Programozható széf", "Síkképernyős tévé", "Hűtőszekrény", "Hajszárító és kozmetikai tükör", "Sötétítő függöny", "Nyitható ablak", "Ingyenes wifi"];

export const faqs = [
  { q: "Hogyan lehet fizetni?", a: "Készpénzzel, bankkártyával (Visa, Mastercard, Maestro) vagy SZÉP kártyával (OTP, MKB, K&H)." },
  { q: "Mi van benne a szoba árában?", a: "A svédasztalos reggeli és a parkolás. Az idegenforgalmi adó nincs benne, ez 18 év felett 450 Ft személyenként és éjszakánként." },
  { q: "Van lift?", a: "Nincs, az emeleteket lépcső köti össze. Ha akadálymentes szobára van szüksége, kérjük, keressen minket a foglalás előtt." },
  { q: "Lehet dohányozni?", a: "A szobák nemdohányzók. A kijelölt helyeken lehet rágyújtani." },
];
/** Idegenforgalmi adó, Ft / fő / éj, 18 év felett */
export const TAX = 450;

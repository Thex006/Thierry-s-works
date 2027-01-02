import type { Lang } from "./lang";
import type { Field, Method, Time } from "./lead";
import { LINKS } from "./links";
import { de } from "./copy.de";
import { es } from "./copy.es";
import { fr } from "./copy.fr";
import { it } from "./copy.it";
import { pl } from "./copy.pl";
import { pt } from "./copy.pt";
import { ro } from "./copy.ro";

type Work = { id: string; title: string; kind: string; text: string; url: string; alt: string };
type Mode = { id: "2d" | "3d" | "both"; name: string; title: string; text: string };

export type Copy = {
  title: string;
  description: string;
  skip: string;
  nav: { work: string; how: string; faq: string; cta: string; language: string; home: string };
  hero: { h1: string[]; sub: string; offer?: string; offerMore?: string; fact: string };
  form: {
    title: string;
    method: string;
    methods: Record<Method, string>;
    time: string;
    times: Record<Time, string>;
    callNote?: string;
    labels: Record<"name" | "email" | "phone" | "company", string>;
    optional: string;
    consentBefore: string;
    consentLink: string;
    consentAfter: string;
    send: Record<Method, string>;
    sending: string;
    errors: Record<Field, string>;
    failed: string;
    rate: string;
    writeUs: string;
    doneTitle: string;
    done: Record<Method, string>;
    again: string;
  };
  tagline: string;
  work: { h2: string; text: string; open: string; items: Work[] };
  modes: { h2: string; text: string; label: string; items: Mode[]; flip: string };
  steps: { h2: string; items: { title: string; text: string }[] };
  faq: { h2: string; items: { q: string; a: string }[] };
  close: { h2: string; text: string; email: string };
  footer: { parent: string; privacy: string; credit: string };
  missing: { h1: string; text: string; back: string };
};

const hu: Copy = {
  title: "Kitebright Studio | Egyedi weboldal helyi vállalkozásoknak",
  description:
    "Egyedi weboldalakat tervezünk és építünk helyi vállalkozásoknak. Add meg az elérhetőséged, és úgy keresünk, ahogy neked kényelmes.",
  skip: "Ugrás a tartalomra",
  nav: { work: "Munkák", how: "Így dolgozunk", faq: "Kérdések", cta: "Beszéljünk", language: "Nyelv", home: "Kitebright Studio, főoldal" },
  hero: {
    h1: ["Weboldal, amit", "büszkén mutatsz", "az ügyfeleidnek"],
    sub: "Egyedi weboldalakat tervezünk és építünk helyi vállalkozásoknak. Add meg az elérhetőséged, és úgy keresünk, ahogy neked kényelmes.",
    offer: "50 000 Ft oldalanként. 3 ingyenes mintaterv, nincs előleg, az első évi tárhely az árban.",
    fact: "Az első beszélgetés ingyenes, és nem kötelez semmire.",
  },
  form: {
    title: "Beszéljünk a weboldaladról",
    method: "Hogyan keressünk?",
    methods: { phone: "Telefon", email: "Email", video: "Videóhívás" },
    time: "Mikor hívjunk?",
    times: { any: "Bármikor", morning: "Délelőtt", afternoon: "Délután", evening: "Este" },
    labels: { name: "Neved", email: "Email, lehetőleg céges", phone: "Telefonszám", company: "Cég vagy weboldal" },
    optional: "ha van",
    consentBefore: "Elolvastam az ",
    consentLink: "adatkezelési tájékoztatót",
    consentAfter: ", és kérem, hogy a Kitebright a megadott elérhetőségeimen keressen az érdeklődésem miatt.",
    send: { phone: "Visszahívást kérek", email: "Emailt kérek", video: "Videóhívást kérek" },
    sending: "Küldés folyamatban",
    errors: {
      name: "Írd be a neved.",
      email: "Adj meg egy működő email címet, például nev@ceg.hu.",
      phone: "Adj meg egy telefonszámot, például +36 30 123 4567.",
      consent: "Az elküldéshez jelöld be ezt a négyzetet.",
    },
    failed: "Nem sikerült elküldeni. Próbáld újra, vagy írj nekünk közvetlenül.",
    rate: "Túl sok próbálkozás érkezett innen. Várj tíz percet, vagy írj nekünk közvetlenül.",
    writeUs: "Email írása",
    doneTitle: "Megkaptuk, köszönjük",
    done: {
      phone: "Ezen a számon hívunk:",
      email: "Erre a címre írunk:",
      video: "A videóhívás linkjét ide küldjük:",
    },
    again: "Másik adatot küldök",
  },
  tagline: "Te jó munkát végzel. Az új ügyfél viszont előbb a weboldaladat látja, és csak utána téged. Olyat építünk, amelyik méltó a munkádhoz.",
  work: {
    h2: "Munkák, amiket élőben is kipróbálhatsz",
    text: "Ezek saját koncepciók, nem ügyfeleink oldalai. Azért készültek, hogy lásd, mit tudunk.",
    open: "Oldal megnyitása",
    items: [
      { id: "orrin-vale", title: "Orrin Vale Kitchens", kind: "Konyhabútor, 2D és 3D koncepció", text: "Egy kitalált konyhakészítő oldala. A ceruzarajz kész konyhává változik, a látogató pedig maga választja ki az ajtót, a követ és a padlót.", url: LINKS.orrin, alt: "Az Orrin Vale Kitchens koncepció nyitóképe: félig ceruzarajz, félig kész konyha" },
      { id: "alte-bistro", title: "Alte Bistro", kind: "Étterem, 2D koncepció", text: "Sötét, hangulatos oldal egy kitalált budapesti bisztrónak. Görgetésre tányérról tányérra mutatja be az étlapot.", url: LINKS.alte, alt: "Az Alte Bistro koncepció nyitóképe egy tálaló séffel" },
      { id: "ledgerline", title: "Ledgerline", kind: "Szoftver, 2D koncepció", text: "Kitalált könyvelőszoftver oldala megtakarítás kalkulátorral és bemutató foglalásával.", url: LINKS.ledgerline, alt: "A Ledgerline koncepció nyitóoldala egyeztetési táblázattal" },
    ],
  },
  modes: {
    h2: "2D, 3D vagy mindkettő",
    text: "Próbáld ki a sárkányon, mi a különbség.",
    label: "Megjelenés",
    items: [
      { id: "2d", name: "2D", title: "Letisztult és könnyű", text: "Fotók, rajzok és finom mozgás sík felületen. Jó választás, ha az ár, a nyitvatartás és a kapcsolat a legfontosabb." },
      { id: "3d", name: "3D", title: "A terméked térben", text: "A látogató görgetésre körbejárja, amit árulsz vagy amivel dolgozol. Számítógépen mutat a legjobban." },
      { id: "both", name: "Mindkettő", title: "Egy kapcsoló dönt", text: "A látogató egy kattintással vált a két változat között, így lassabb gépen is teljes oldalt kap." },
    ],
    flip: "Váltás 2D és 3D között",
  },
  steps: {
    h2: "Három lépés az új weboldalig",
    items: [
      { title: "Megadod az elérhetőséged", text: "Név, email, telefon. Azt is megmondod, hogyan és mikor keressünk." },
      { title: "Beszélünk", text: "Elmondod, mivel foglalkozol és mit vársz az oldaltól. Mi elmondjuk, mit javaslunk és mennyibe kerül." },
      { title: "Megépítjük", text: "Kapsz egy linket, amin megnézed az oldalt, mielőtt bárki más látná. Elmondod, min változtatnál, aztán élesítjük." },
    ],
  },
  faq: {
    h2: "Gyakori kérdések",
    items: [
      { q: "Mennyibe kerül egy weboldal?", a: "Oldalanként 50 000 Ft. Előleget nem kérünk: csak akkor fizetsz, ha elkészült az oldal, és elégedett vagy vele. A pontos árat még a munka kezdete előtt megmondjuk." },
      { q: "Mi történik, miután elküldtem az űrlapot?", a: "Az adataid emailben érkeznek meg hozzánk. Utána azon a módon keresünk, amelyiket választottad." },
      { q: "Már van weboldalam. Azzal is tudtok valamit kezdeni?", a: "Igen. Írd be a címét az űrlapba, és a beszélgetésre úgy készülünk, hogy már megnéztük." },
      { q: "Mit kell adnom hozzá?", a: "Logót, fotókat és a szolgáltatásaid listáját, ha megvannak. Ha valami hiányzik, a beszélgetésen átvesszük, hogyan pótoljuk." },
      { q: "Magyarul és angolul is elkészül az oldal?", a: "Igen, kérheted egy nyelven vagy mindkettőn. Ez az oldal is így működik." },
      { q: "Ki áll a Kitebright mögött?", a: "A Kitebright Studio a Punctum webes stúdiója. A Punctum egy fiatal cég, amelynek saját terméke hosszú videókból készít rövid klipeket." },
    ],
  },
  close: { h2: "Mondd el, milyen oldalra van szükséged", text: "Add meg, hol érünk el. Ha inkább te írnál először, ide írj:", email: "Email a Kitebrightnak" },
  footer: { parent: "a Punctum company", privacy: "Adatkezelési tájékoztató", credit: "A bemutatott oldalak saját koncepciók." },
  missing: { h1: "Ez az oldal elszállt", text: "A cím hibás, vagy az oldal már nem létezik.", back: "Vissza a főoldalra" },
};

const en: Copy = {
  title: "Kitebright Studio | Custom websites for local businesses",
  description: "We design and build custom websites for local businesses. Leave your details and we will contact you the way you prefer.",
  skip: "Skip to content",
  nav: { work: "Work", how: "How it works", faq: "Questions", cta: "Let's talk", language: "Language", home: "Kitebright Studio, home" },
  hero: {
    h1: ["A website you are", "proud to show", "your customers"],
    sub: "We design and build custom websites for local businesses. Leave your details and we will contact you the way you prefer.",
    fact: "The first conversation is free and commits you to nothing.",
  },
  form: {
    title: "Let's talk about your website",
    method: "How should we contact you?",
    methods: { phone: "Phone", email: "Email", video: "Video call" },
    time: "When should we call?",
    times: { any: "Any time", morning: "Morning", afternoon: "Afternoon", evening: "Evening" },
    labels: { name: "Your name", email: "Email, business if possible", phone: "Phone number", company: "Company or site" },
    optional: "optional",
    consentBefore: "I have read the ",
    consentLink: "privacy notice",
    consentAfter: " and ask Kitebright to contact me about my enquiry using these details.",
    send: { phone: "Call me back", email: "Email me", video: "Set up a video call" },
    sending: "Sending",
    errors: {
      name: "Enter your name.",
      email: "Enter a working email address, such as name@company.com.",
      phone: "Enter a phone number, such as +44 20 7946 0000.",
      consent: "Tick this box to send the form.",
    },
    failed: "The form was not sent. Try again, or write to us directly.",
    rate: "Too many attempts came from here. Wait ten minutes, or write to us directly.",
    writeUs: "Write an email",
    doneTitle: "We have your details, thank you",
    done: { phone: "We will call you on:", email: "We will write to:", video: "We will send the video call link to:" },
    again: "Send different details",
  },
  tagline: "You do good work. But a new customer sees your website first, and you second. We build one that lives up to the work.",
  work: {
    h2: "Work you can try live",
    text: "These are our own concepts, not client sites. We made them so you can see what we do.",
    open: "Open the site",
    items: [
      { id: "orrin-vale", title: "Orrin Vale Kitchens", kind: "Kitchens, 2D and 3D concept", text: "The site of an invented kitchen maker. A pencil drawing turns into the finished kitchen, and visitors pick the doors, stone and floor themselves.", url: LINKS.orrin, alt: "Opening screen of the Orrin Vale Kitchens concept, half pencil drawing and half finished kitchen" },
      { id: "alte-bistro", title: "Alte Bistro", kind: "Restaurant, 2D concept", text: "A dark, atmospheric site for an invented Budapest bistro. Scrolling serves the menu plate by plate.", url: LINKS.alte, alt: "Opening screen of the Alte Bistro concept with a chef plating food" },
      { id: "ledgerline", title: "Ledgerline", kind: "Software, 2D concept", text: "The site of an invented bookkeeping product, with a savings calculator and demo booking.", url: LINKS.ledgerline, alt: "Opening screen of the Ledgerline concept with a reconciliation table" },
    ],
  },
  modes: {
    h2: "2D, 3D or both",
    text: "Try the difference on the kite.",
    label: "Look",
    items: [
      { id: "2d", name: "2D", title: "Clean and light", text: "Photos, drawings and gentle motion on a flat surface. A good choice when prices, opening hours and contact details matter most." },
      { id: "3d", name: "3D", title: "Your product in space", text: "Visitors scroll their way around what you sell or work with. It looks its best on a computer." },
      { id: "both", name: "Both", title: "One switch decides", text: "Visitors change between the two versions with one click, so a slower computer still gets the full site." },
    ],
    flip: "Switch between 2D and 3D",
  },
  steps: {
    h2: "Three steps to your new website",
    items: [
      { title: "Leave your details", text: "Name, email, phone. You also say how and when we should get in touch." },
      { title: "We talk", text: "You tell us what you do and what the site is for. We tell you what we suggest and what it costs." },
      { title: "We build it", text: "You get a link to see the site before anyone else does. You say what to change, then it goes live." },
    ],
  },
  faq: {
    h2: "Common questions",
    items: [
      { q: "How much does a website cost?", a: "It depends on how many pages you need and whether you want 2D or 3D. We tell you the price before any work starts." },
      { q: "What happens after I send the form?", a: "Your details reach us by email. Then we contact you the way you chose." },
      { q: "I already have a website. Can you work with it?", a: "Yes. Put its address in the form and we will have looked at it before we talk." },
      { q: "What do you need from me?", a: "Your logo, photos and a list of your services, if you have them. If something is missing, we work out how to fill the gap when we talk." },
      { q: "Can the site be in more than one language?", a: "Yes. This site, for example, comes in nine languages." },
      { q: "Who is behind Kitebright?", a: "Kitebright Studio is the web studio of Punctum, a young company whose own product turns long videos into short clips." },
    ],
  },
  close: { h2: "Tell us what kind of site you need", text: "Say where we can reach you. If you would rather write first, use this address:", email: "Email Kitebright" },
  footer: { parent: "a Punctum company", privacy: "Privacy notice", credit: "The sites shown are our own concepts." },
  missing: { h1: "This page flew away", text: "The address is wrong, or the page no longer exists.", back: "Back to the home page" },
};

export const COPY: Record<Lang, Copy> = { en, hu, ro, pl, de, fr, es, it, pt };

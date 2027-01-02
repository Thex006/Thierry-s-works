import type { Copy } from "./copy";
import { LINKS } from "./links";

/** Keeps words such as "site-ul" on one line, with a joiner on both sides of the hyphen. */
const joined = <T,>(value: T): T =>
  (typeof value === "string" && !value.startsWith("http")
    ? value.replace(/(\p{L})-(\p{L})/gu, "$1\u2060-\u2060$2")
    : Array.isArray(value) ? value.map(joined)
    : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, v]) => [key, key === "id" ? v : joined(v)]))
    : value) as T;

const words: Copy = {
  title: "Kitebright Studio | Site-uri web la comandă pentru afaceri locale",
  description: "Proiectăm și construim site-uri web la comandă pentru afaceri locale. Lasă-ne datele tale și te contactăm așa cum preferi.",
  skip: "Sari la conținut",
  nav: { work: "Lucrări", how: "Cum lucrăm", faq: "Întrebări", cta: "Hai să vorbim", language: "Limba", home: "Kitebright Studio, pagina principală" },
  hero: {
    h1: ["Un site pe care", "îl arăți cu mândrie", "clienților tăi"],
    sub: "Proiectăm și construim site-uri web la comandă pentru afaceri locale. Lasă-ne datele tale și te contactăm așa cum preferi.",
    offer: "650 lei pe pagină, de la 1 martie 1300 lei.",
    offerMore: "3 propuneri de design gratuite, fără avans, cu găzduirea pe primul an inclusă în preț.",
    fact: "Prima discuție este gratuită și nu te obligă la nimic.",
  },
  form: {
    title: "Hai să vorbim despre site-ul tău",
    method: "Cum te contactăm?",
    methods: { phone: "Telefon", email: "Email", video: "Apel video" },
    time: "Când te sunăm?",
    times: { any: "Oricând", morning: "Dimineața", afternoon: "După prânz", evening: "Seara" },
    callNote: "Discuțiile telefonice și video sunt în engleză. Dacă alegi emailul, ne poți scrie în română.",
    labels: { name: "Numele tău", email: "Email, de preferat de firmă", phone: "Număr de telefon", company: "Firmă sau site" },
    optional: "opțional",
    consentBefore: "Am citit ",
    consentLink: "nota de informare privind datele personale",
    consentAfter: " și cer ca Kitebright să mă contacteze la aceste date în legătură cu solicitarea mea.",
    send: { phone: "Sunați-mă", email: "Scrieți-mi un email", video: "Programați un apel video" },
    sending: "Se trimite",
    errors: {
      name: "Scrie numele tău.",
      email: "Scrie o adresă de email valabilă, de exemplu nume@firma.ro.",
      phone: "Scrie un număr de telefon, de exemplu +40 712 345 678.",
      consent: "Bifează căsuța ca să poți trimite formularul.",
    },
    failed: "Formularul nu a fost trimis. Încearcă din nou sau scrie-ne direct.",
    rate: "Au venit prea multe încercări de aici. Așteaptă zece minute sau scrie-ne direct.",
    writeUs: "Scrie un email",
    doneTitle: "Am primit datele tale, mulțumim",
    done: { phone: "Te sunăm la:", email: "Îți scriem la:", video: "Trimitem linkul pentru apelul video la:" },
    again: "Trimite alte date",
  },
  tagline: "Tu faci treabă bună. Dar un client nou îți vede întâi site-ul și abia apoi pe tine. Noi construim unul pe măsura muncii tale.",
  work: {
    h2: "Lucrări pe care le poți încerca pe viu",
    text: "Sunt concepte proprii, nu site-uri ale clienților. Le-am făcut ca să vezi ce putem.",
    open: "Deschide site-ul",
    items: [
      { id: "orrin-vale", title: "Orrin Vale Kitchens", kind: "Bucătării, concept 2D și 3D", text: "Site-ul unui producător de bucătării inventat. Un desen în creion se transformă în bucătăria finisată, iar vizitatorii își aleg singuri ușile, piatra și podeaua.", url: LINKS.orrin, alt: "Primul ecran al conceptului Orrin Vale Kitchens, jumătate desen în creion, jumătate bucătărie finisată" },
      { id: "alte-bistro", title: "Alte Bistro", kind: "Restaurant, concept 2D", text: "Un site întunecat și plin de atmosferă pentru un bistro inventat din Budapesta. Pe măsură ce derulezi, meniul apare farfurie cu farfurie.", url: LINKS.alte, alt: "Primul ecran al conceptului Alte Bistro, cu un bucătar care aranjează o farfurie" },
      { id: "ledgerline", title: "Ledgerline", kind: "Software, concept 2D", text: "Site-ul unui program de contabilitate inventat, cu un calculator de economii și programare pentru o demonstrație.", url: LINKS.ledgerline, alt: "Primul ecran al conceptului Ledgerline, cu un tabel de reconciliere" },
    ],
  },
  modes: {
    h2: "2D, 3D sau ambele",
    text: "Vezi diferența pe zmeu.",
    label: "Aspect",
    items: [
      { id: "2d", name: "2D", title: "Curat și ușor", text: "Fotografii, desene și mișcare discretă pe o suprafață plană. O alegere bună când contează cel mai mult prețurile, programul și datele de contact." },
      { id: "3d", name: "3D", title: "Produsul tău în spațiu", text: "Derulând pagina, vizitatorii se plimbă în jurul a ceea ce vinzi sau folosești. Arată cel mai bine pe calculator." },
      { id: "both", name: "Ambele", title: "Un singur buton decide", text: "Vizitatorii trec de la o variantă la alta cu un clic, așa că și un calculator mai lent primește site-ul complet." },
    ],
    flip: "Comută între 2D și 3D",
  },
  steps: {
    h2: "Trei pași până la noul tău site",
    items: [
      { title: "Ne lași datele tale", text: "Nume, email, telefon. Ne spui și cum și când să te contactăm." },
      { title: "Vorbim", text: "Ne spui cu ce te ocupi și la ce îți trebuie site-ul. Noi îți spunem ce recomandăm și cât costă." },
      { title: "Îl construim", text: "Primești un link ca să vezi site-ul înaintea tuturor. Ne spui ce să schimbăm, apoi îl publicăm." },
    ],
  },
  faq: {
    h2: "Întrebări frecvente",
    items: [
      { q: "Cât costă un site?", a: "650 lei pe pagină, iar de la 1 martie 1300 lei. Nu cerem avans: plătești doar după ce site-ul este gata și îți place. Îți spunem prețul exact înainte să începem lucrul." },
      { q: "Ce se întâmplă după ce trimit formularul?", a: "Datele tale ajung la noi prin email. Apoi te contactăm așa cum ai ales." },
      { q: "În ce limbă vorbim?", a: "La telefon și în apelurile video vorbim în engleză. Prin email ne poți scrie în română și îți răspundem în română." },
      { q: "Am deja un site. Puteți lucra cu el?", a: "Da. Scrie-i adresa în formular și ne uităm la el înainte să vorbim." },
      { q: "De ce aveți nevoie de la mine?", a: "De logo, fotografii și lista serviciilor tale, dacă le ai. Dacă lipsește ceva, stabilim împreună cum completăm." },
      { q: "Site-ul poate fi în română și în engleză?", a: "Da, într-o singură limbă sau în amândouă. Și site-ul acesta este în mai multe limbi." },
      { q: "Cine este în spatele Kitebright?", a: "Kitebright Studio este studioul web al Punctum, o companie tânără al cărei produs propriu transformă videoclipuri lungi în clipuri scurte." },
    ],
  },
  close: { h2: "Spune-ne ce fel de site îți trebuie", text: "Spune-ne unde te găsim. Dacă preferi să ne scrii mai întâi, folosește adresa:", email: "Scrie la Kitebright" },
  footer: { parent: "a Punctum company", privacy: "Datele personale", credit: "Site-urile prezentate sunt concepte proprii." },
  missing: { h1: "Pagina asta și-a luat zborul", text: "Adresa este greșită sau pagina nu mai există.", back: "Înapoi la pagina principală" },
};

export const ro: Copy = { ...joined(words), title: words.title, description: words.description };

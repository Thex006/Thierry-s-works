import type { Lang } from "./lang";

type Notice = { title: string; updated: string; back: string; sections: { h2: string; body: string[] }[] };

/** Describes what lib/receiveLead.ts really does. Change both together. */
export const PRIVACY: Record<Lang, Notice> = {
  hu: {
    title: "Adatkezelési tájékoztató",
    updated: "Hatályos: 2027. január 2.",
    back: "Vissza a főoldalra",
    sections: [
      { h2: "Ki kezeli az adataidat", body: ["Az adatkezelő a Kitebright Studio, a Punctum webes stúdiója. Adatvédelmi kérdésben és bármilyen kéréssel ide írj: kitebright.hq@gmail.com vagy Thierry@kitebrightstudio.site."] },
      { h2: "Milyen adatokat kérünk", body: ["Név, email cím, telefonszám, a cég neve vagy weboldala (ha megadod), valamint az, hogyan és mikor keressünk. Telefonszám nélkül is írhatsz, ha az emailt választod. A név és az email cím nélkül nem tudunk válaszolni.", "Ha hirdetésből érkeztél, a hirdetés címében szereplő kampánynevet is megkapjuk, hogy tudjuk, melyik hirdetés működik.", "Megnézzük, melyik országból nyitod meg az oldalt, hogy a te nyelveden jelenjen meg. Ezt nem tároljuk."] },
      { h2: "Mire használjuk", body: ["Csak arra, hogy felvegyük veled a kapcsolatot az érdeklődésed miatt, és ajánlatot adjunk. Hírlevelet nem küldünk, és az adataidat nem adjuk el."] },
      { h2: "Jogalap", body: ["Az általad kért, szerződéskötést megelőző lépések megtétele: a GDPR 6. cikk (1) bekezdés b) pontja. Ha cég nevében írsz, az üzleti megkeresések megválaszolásához fűződő jogos érdekünk: a 6. cikk (1) bekezdés f) pontja. A kampánynevet szintén jogos érdek alapján kezeljük."] },
      { h2: "Kik segítenek ebben", body: ["Cloudflare: ez a szolgáltató futtatja a weboldalt. Mint minden tárhelynél, itt rövid ideig technikai naplók keletkeznek, például az IP címmel.", "Resend: ez a szolgáltató továbbítja az űrlapot emailben.", "Google: a Gmail postafiókunkba érkezik az üzeneted.", "Ezek a cégek az Egyesült Államokban is kezelhetnek adatokat, az uniós és a brit jog által megkövetelt garanciák mellett."] },
      { h2: "Meddig őrizzük meg", body: ["Ha nem dolgozunk együtt, az utolsó üzenetváltás után legfeljebb 12 hónappal töröljük az adataidat. Kérésedre hamarabb is. Ha megrendelés lesz belőle, a szerződéshez és a számlázáshoz szükséges adatokat a törvényben előírt ideig őrizzük."] },
      { h2: "Sütik", body: ["Ez az oldal nem használ sütiket, és nem fut rajta hirdetési vagy látogatottságmérő kód."] },
      { h2: "Milyen jogaid vannak", body: ["Kérheted az adataid másolatát, javítását, törlését, a kezelés korlátozását és az adatok átadását, valamint tiltakozhatsz a jogos érdeken alapuló kezelés ellen. Írj a kitebright.hq@gmail.com vagy a Thierry@kitebrightstudio.site címre, egy hónapon belül válaszolunk. Automatikus döntést nem hozunk rólad."] },
      { h2: "Panasz", body: ["Ha úgy gondolod, hogy hibáztunk, panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (naih.hu), az Egyesült Királyságban pedig az Information Commissioner's Office hatóságnál (ico.org.uk). Bírósághoz is fordulhatsz."] },
    ],
  },
  ro: {
    title: "Notă de informare privind datele personale",
    updated: "În vigoare din 2 ianuarie 2027",
    back: "Înapoi la pagina principală",
    sections: [
      { h2: "Cine răspunde de datele tale", body: ["Operatorul este Kitebright Studio, studioul web al Punctum. Pentru orice întrebare sau cerere privind datele personale, scrie la kitebright.hq@gmail.com sau Thierry@kitebrightstudio.site."] },
      { h2: "Ce date cerem", body: ["Numele, adresa de email, numărul de telefon, numele firmei sau site-ul, dacă le dai, și cum și când vrei să te contactăm. Poți lăsa gol numărul de telefon dacă alegi emailul. Fără nume și adresă de email nu îți putem răspunde.", "Dacă vii dintr-o reclamă, primim și numele campaniei din adresa reclamei, ca să știm care reclamă funcționează.", "Verificăm din ce țară deschizi site-ul, ca să apară în limba ta. Nu păstrăm această informație."] },
      { h2: "La ce le folosim", body: ["Doar ca să te contactăm în legătură cu solicitarea ta și să îți facem o ofertă. Nu trimitem newslettere și nu îți vindem datele."] },
      { h2: "Temeiul legal", body: ["Pașii ceruți de tine înainte de încheierea unui contract: articolul 6 alineatul (1) litera (b) din GDPR. Dacă scrii în numele unei firme, interesul nostru legitim de a răspunde solicitărilor comerciale: articolul 6 alineatul (1) litera (f). Numele campaniei îl prelucrăm tot pe baza interesului legitim."] },
      { h2: "Cine ne ajută", body: ["Cloudflare găzduiește acest site. Ca orice serviciu de găzduire, păstrează pentru scurt timp jurnale tehnice, care pot include adresa ta IP.", "Resend ne transmite formularul prin email.", "Google: mesajul tău ajunge în căsuța noastră Gmail.", "Aceste companii pot prelucra date și în Statele Unite, cu garanțiile cerute de legislația UE și a Regatului Unit."] },
      { h2: "Cât timp le păstrăm", body: ["Dacă nu ajungem să lucrăm împreună, îți ștergem datele în cel mult 12 luni de la ultimul mesaj, sau mai devreme, la cererea ta. Dacă ne faci o comandă, păstrăm datele necesare pentru contract și facturi atât cât cere legea."] },
      { h2: "Cookie-uri", body: ["Acest site nu folosește cookie-uri și nu rulează coduri de publicitate sau de urmărire a vizitatorilor."] },
      { h2: "Drepturile tale", body: ["Poți cere o copie a datelor tale, corectarea, ștergerea, restricționarea sau transferul lor și te poți opune prelucrării bazate pe interes legitim. Scrie la kitebright.hq@gmail.com sau Thierry@kitebrightstudio.site și îți răspundem în cel mult o lună. Nu luăm decizii automate despre tine."] },
      { h2: "Plângeri", body: ["Dacă crezi că am greșit, poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (dataprotection.ro) sau, în Regatul Unit, la Information Commissioner's Office (ico.org.uk). Te poți adresa și instanței."] },
    ],
  },
  pl: {
    title: "Informacja o danych osobowych",
    updated: "Obowiązuje od 2 stycznia 2027",
    back: "Wróć na stronę główną",
    sections: [
      { h2: "Kto odpowiada za Twoje dane", body: ["Administratorem jest Kitebright Studio, studio internetowe Punctum. W każdej sprawie dotyczącej danych osobowych napisz na kitebright.hq@gmail.com lub Thierry@kitebrightstudio.site."] },
      { h2: "O jakie dane prosimy", body: ["Imię i nazwisko, adres e-mail, numer telefonu, nazwę firmy lub adres strony, jeśli je podasz, oraz informację, jak i kiedy mamy się odezwać. Jeśli wybierzesz e-mail, numer telefonu możesz pominąć. Bez imienia i adresu e-mail nie możemy odpowiedzieć.", "Jeśli trafisz tu z reklamy, otrzymujemy też nazwę kampanii z adresu reklamy, żeby wiedzieć, która reklama działa.", "Sprawdzamy, z jakiego kraju otwierasz stronę, aby pokazać ją w Twoim języku. Nie zapisujemy tej informacji."] },
      { h2: "Do czego ich używamy", body: ["Tylko po to, aby skontaktować się z Tobą w sprawie zapytania i przedstawić ofertę. Nie wysyłamy newsletterów i nie sprzedajemy Twoich danych."] },
      { h2: "Podstawa prawna", body: ["Działania podjęte na Twoją prośbę przed zawarciem umowy: art. 6 ust. 1 lit. b RODO. Jeśli piszesz w imieniu firmy, nasz prawnie uzasadniony interes, czyli odpowiadanie na zapytania biznesowe: art. 6 ust. 1 lit. f RODO. Nazwę kampanii również przetwarzamy na podstawie uzasadnionego interesu."] },
      { h2: "Kto nam pomaga", body: ["Cloudflare utrzymuje tę stronę. Jak każdy hosting przez krótki czas przechowuje dzienniki techniczne, które mogą zawierać Twój adres IP.", "Resend przekazuje nam formularz e-mailem.", "Google: Twoja wiadomość trafia do naszej skrzynki Gmail.", "Firmy te mogą przetwarzać dane także w Stanach Zjednoczonych, z zabezpieczeniami wymaganymi przez prawo UE i Wielkiej Brytanii."] },
      { h2: "Jak długo je przechowujemy", body: ["Jeśli nie rozpoczniemy współpracy, usuniemy Twoje dane najpóźniej 12 miesięcy po ostatniej wiadomości, a na Twoją prośbę wcześniej. Jeśli złożysz zamówienie, dane potrzebne do umowy i faktur przechowujemy tak długo, jak wymaga tego prawo."] },
      { h2: "Pliki cookie", body: ["Ta strona nie używa plików cookie ani kodów reklamowych i śledzących."] },
      { h2: "Twoje prawa", body: ["Możesz poprosić o kopię swoich danych, ich poprawienie, usunięcie, ograniczenie przetwarzania lub przeniesienie, a także sprzeciwić się przetwarzaniu opartemu na uzasadnionym interesie. Napisz na kitebright.hq@gmail.com lub Thierry@kitebrightstudio.site, a odpowiemy w ciągu miesiąca. Nie podejmujemy wobec Ciebie zautomatyzowanych decyzji."] },
      { h2: "Skargi", body: ["Jeśli uważasz, że popełniliśmy błąd, możesz złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (uodo.gov.pl), a w Wielkiej Brytanii do Information Commissioner's Office (ico.org.uk). Możesz też zwrócić się do sądu."] },
    ],
  },
  en: {
    title: "Privacy notice",
    updated: "In force from 2 January 2027",
    back: "Back to the home page",
    sections: [
      { h2: "Who looks after your data", body: ["The controller is Kitebright Studio, the web studio of Punctum. For any privacy question or request, write to kitebright.hq@gmail.com or Thierry@kitebrightstudio.site."] },
      { h2: "What we ask for", body: ["Your name, email address, phone number, company name or website if you give it, and how and when you want to be contacted. You can leave out the phone number if you choose email. Without a name and an email address we cannot answer you.", "If you came from an ad, we also receive the campaign name in the ad's address, so we know which ad works.", "We check which country you open the site from, so it appears in your language. We do not store this."] },
      { h2: "What we use it for", body: ["Only to contact you about your enquiry and to give you a quote. We send no newsletters and we do not sell your data."] },
      { h2: "Legal basis", body: ["Taking the steps you asked for before a contract: Article 6(1)(b) of the UK GDPR and the EU GDPR. If you write on behalf of a company, our legitimate interest in answering business enquiries: Article 6(1)(f). We handle the campaign name under legitimate interest too."] },
      { h2: "Who helps us", body: ["Cloudflare runs this website. Like any host, it keeps short lived technical logs, which can include your IP address.", "Resend passes the form on to us by email.", "Google: your message arrives in our Gmail inbox.", "These companies may process data in the United States, under the safeguards that UK and EU law require."] },
      { h2: "How long we keep it", body: ["If we do not end up working together, we delete your details no later than 12 months after our last exchange, or sooner if you ask. If you order from us, we keep what the contract and invoices need for as long as the law requires."] },
      { h2: "Cookies", body: ["This site uses no cookies and runs no advertising or visitor tracking code."] },
      { h2: "Your rights", body: ["You can ask for a copy of your data, have it corrected, deleted, restricted or passed on, and object to handling based on legitimate interest. Write to kitebright.hq@gmail.com or Thierry@kitebrightstudio.site and we will answer within one month. We make no automated decisions about you."] },
      { h2: "Complaints", body: ["If you think we got something wrong, you can complain to the Information Commissioner's Office in the UK (ico.org.uk) or to the Hungarian data protection authority, NAIH (naih.hu). You can also go to court."] },
    ],
  },
};

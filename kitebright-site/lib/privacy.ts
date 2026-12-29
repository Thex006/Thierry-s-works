import type { Lang } from "./lang";

type Notice = { title: string; updated: string; back: string; sections: { h2: string; body: string[] }[] };

/** Describes what lib/receiveLead.ts really does. Change both together. */
export const PRIVACY: Record<Lang, Notice> = {
  hu: {
    title: "Adatkezelési tájékoztató",
    updated: "Hatályos: 2026. december 24.",
    back: "Vissza a főoldalra",
    sections: [
      { h2: "Ki kezeli az adataidat", body: ["Az adatkezelő a Kitebright Studio, a Punctum webes stúdiója. Adatvédelmi kérdésben és bármilyen kéréssel ide írj: kitebright.hq@gmail.com vagy Thierry@kitebrightstudio.site."] },
      { h2: "Milyen adatokat kérünk", body: ["Név, email cím, telefonszám, a cég neve vagy weboldala (ha megadod), valamint az, hogyan és mikor keressünk. Telefonszám nélkül is írhatsz, ha az emailt választod. A név és az email cím nélkül nem tudunk válaszolni.", "Ha hirdetésből érkeztél, a hirdetés címében szereplő kampánynevet is megkapjuk, hogy tudjuk, melyik hirdetés működik."] },
      { h2: "Mire használjuk", body: ["Csak arra, hogy felvegyük veled a kapcsolatot az érdeklődésed miatt, és ajánlatot adjunk. Hírlevelet nem küldünk, és az adataidat nem adjuk el."] },
      { h2: "Jogalap", body: ["Az általad kért, szerződéskötést megelőző lépések megtétele: a GDPR 6. cikk (1) bekezdés b) pontja. Ha cég nevében írsz, az üzleti megkeresések megválaszolásához fűződő jogos érdekünk: a 6. cikk (1) bekezdés f) pontja. A kampánynevet szintén jogos érdek alapján kezeljük."] },
      { h2: "Kik segítenek ebben", body: ["Cloudflare: ez a szolgáltató futtatja a weboldalt. Mint minden tárhelynél, itt rövid ideig technikai naplók keletkeznek, például az IP címmel.", "Resend: ez a szolgáltató továbbítja az űrlapot emailben.", "Google: a Gmail postafiókunkba érkezik az üzeneted.", "Ezek a cégek az Egyesült Államokban is kezelhetnek adatokat, az uniós és a brit jog által megkövetelt garanciák mellett."] },
      { h2: "Meddig őrizzük meg", body: ["Ha nem dolgozunk együtt, az utolsó üzenetváltás után legfeljebb 12 hónappal töröljük az adataidat. Kérésedre hamarabb is. Ha megrendelés lesz belőle, a szerződéshez és a számlázáshoz szükséges adatokat a törvényben előírt ideig őrizzük."] },
      { h2: "Sütik", body: ["Ez az oldal nem használ sütiket, és nem fut rajta hirdetési vagy látogatottságmérő kód."] },
      { h2: "Milyen jogaid vannak", body: ["Kérheted az adataid másolatát, javítását, törlését, a kezelés korlátozását és az adatok átadását, valamint tiltakozhatsz a jogos érdeken alapuló kezelés ellen. Írj a kitebright.hq@gmail.com vagy a Thierry@kitebrightstudio.site címre, egy hónapon belül válaszolunk. Automatikus döntést nem hozunk rólad."] },
      { h2: "Panasz", body: ["Ha úgy gondolod, hogy hibáztunk, panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (naih.hu), az Egyesült Királyságban pedig az Information Commissioner's Office hatóságnál (ico.org.uk). Bírósághoz is fordulhatsz."] },
    ],
  },
  en: {
    title: "Privacy notice",
    updated: "In force from 24 December 2026",
    back: "Back to the home page",
    sections: [
      { h2: "Who looks after your data", body: ["The controller is Kitebright Studio, the web studio of Punctum. For any privacy question or request, write to kitebright.hq@gmail.com or Thierry@kitebrightstudio.site."] },
      { h2: "What we ask for", body: ["Your name, email address, phone number, company name or website if you give it, and how and when you want to be contacted. You can leave out the phone number if you choose email. Without a name and an email address we cannot answer you.", "If you came from an ad, we also receive the campaign name in the ad's address, so we know which ad works."] },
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

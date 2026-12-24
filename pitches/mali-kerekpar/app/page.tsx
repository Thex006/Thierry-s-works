import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import Finder from "@/components/Finder";
import OpenNow from "@/components/OpenNow";
import Range from "@/components/Range";
import Stage from "@/components/Stage";
import { SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { shop } from "@/lib/content";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="fixed inset-x-0 top-0 z-50 bg-ink/85 backdrop-blur-md">
        <div className={`${wrap} flex h-16 items-center justify-between`}>
          <a href="#top" className="logo">MALI</a>
          <div className="flex items-center gap-8">
            <nav aria-label="Főmenü" className="body-1 hidden items-center gap-8 lg:flex">
              <a className="hover:text-neon" href="#valaszto">Méretválasztó</a><a className="hover:text-neon" href="#bringak">Bringák</a><a className="hover:text-neon" href="#szerviz">Magura szerviz</a><a className="hover:text-neon" href="#uzlet">Üzlet</a>
            </nav>
            <ModeSwitch />
          </div>
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="valaszto" className="py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Melyik Mali a tiéd?</h2>
            <p className="title-2 mt-6 max-w-[520px] text-mute">Két kérdés, és kész. A vázméret ökölszabály alapján jön ki, a végső szót a próbakör mondja ki.</p>
            <div className="mt-12"><Finder /></div>
          </div>
        </section>

        <section className="py-24 lg:py-40">
          <div className={wrap}><Tagline className="heading-1 max-w-[1180px]" text="Három évesen egy tizennégy colossal kezded. Aztán megkapod az első váltóst, a montit, és egyszer csak a karbon Phoenixen ülsz." /></div>
        </section>

        <section id="bringak" className="py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">A teljes Mali család</h2>
            <p className="title-2 mb-10 mt-6 max-w-[560px] text-mute">Nálunk Cannondale, GT, Mongoose és Wheeler is van. Készletről és árról telefonon mondunk biztosat.</p>
            <Range />
          </div>
        </section>

        <section id="szerviz" className="py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Magura fék? Két nap</h2>
            <div className="mt-12 grid gap-3 lg:grid-cols-4">
              <div className="flex flex-col justify-between gap-16 rounded-2xl bg-neon p-6 text-ink sm:p-8 lg:col-span-2 lg:row-span-2">
                <p className="giant">48<span className="heading-3"> óra</span></p>
                <p className="title-2 max-w-[440px]">Legfeljebb ennyi, és a garanciális fékedet megjavítjuk vagy kicseréljük a Bécsi úti szervizben.</p>
              </div>
              <div className="card p-6 sm:p-8"><p className="heading-2">2 év</p><p className="body-3 mt-4 text-mute">teljes körű garancia az új Magura hidraulikus fékekre</p></div>
              <div className="card p-6 sm:p-8"><p className="heading-2">5 év</p><p className="body-3 mt-4 text-mute">garancia arra, hogy nem szivárog</p></div>
              <div className="card p-6 sm:p-8 lg:col-span-2"><p className="heading-5">Mit hozz magaddal?</p><p className="body-3 mt-3 text-mute">A blokkot, a számlát vagy a garancialevelet. A garancia az Európai Unióban vásárolt fékekre szól, mindegy, milyen márkájú bringán van.</p></div>
            </div>
          </div>
        </section>

        <section id="uzlet" className="py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Gurulj be hozzánk</h2>
            <div className="mt-12 grid gap-3 lg:grid-cols-2">
              <div className="card flex flex-col justify-between gap-10 p-6 sm:p-8">
                <ul className="title-2 space-y-4">
                  <li className="flex gap-3"><MapPin size={26} weight="fill" className="shrink-0 text-neon" /><a className="plain" href={shop.map}>{shop.address}</a></li>
                  {shop.phones.map(([n, t]) => <li key={n} className="flex gap-3"><Phone size={26} weight="fill" className="shrink-0 text-neon" /><a className="plain" href={t}>{n}</a></li>)}
                  <li className="flex gap-3"><EnvelopeSimple size={26} weight="fill" className="shrink-0 text-neon" /><a className="plain" href={`mailto:${shop.email}`}>{shop.email}</a></li>
                </ul>
                <p className="body-3 text-mute">Parkolni ingyen lehet, az üzlet előtt vagy a kereskedőház udvarában.</p>
              </div>
              <div className="card p-6 sm:p-8">
                <OpenNow />
                <dl className="mt-6">{[["Hétfőtől péntekig", "10:00 – 18:00"], ["Szombat", "9:00 – 13:00"], ["Vasárnap", "Zárva"]].map(([d, h]) => <div key={d} className="heading-5 flex justify-between gap-4 py-3"><dt>{d}</dt><dd className="tabular-nums">{h}</dd></div>)}</dl>
                <p className="body-3 mt-4 text-mute">Ünnepek körül hívj fel minket, mielőtt elindulsz.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="pb-10 pt-6">
        <div className={wrap}>
          <p className="body-6 max-w-[820px] text-mute">Nem hivatalos demó, a Kitebright Studio (a Punctum company) készítette. Nem a J. P. Mali Kft. üzemelteti, és nem a cég rendelte meg. A bringák fotói és adatai a mali.hu oldalról származnak, és a tulajdonosukat illetik. A 3D kerék a mi modellünk. A keresők nem találják meg, kérésre azonnal levesszük.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about-this-demo/">A demóról és az adatkezelésről</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

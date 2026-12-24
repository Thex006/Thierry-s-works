import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import Planner from "@/components/Planner";
import Stage from "@/components/Stage";
import { Rise, SmoothScroll } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { products, shop } from "@/lib/content";

const pad = "px-6 sm:px-14 xl:px-20";
const partners = ["Danubius Hotels", "Ramada", "CBA", "Coop", "Reál", "Gála Party Service", "Éden Party Service", "Bonus Party Service"];

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className={`cell fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b-4 border-grout ${pad}`}>
        <a href="#top" className="logo">Cipó</a>
        <div className="flex items-center gap-8">
          <nav aria-label="Főmenü" className="body-1 hidden items-center gap-8 lg:flex"><a className="nav" href="#pekaru">Pékáru</a><a className="nav" href="#rendeles">Mennyi kell?</a><a className="nav" href="#kapcsolat">Kapcsolat</a></nav>
          <ModeSwitch />
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="pekaru" className="border-t-4 border-grout">
          <div className={`cell pb-12 pt-24 lg:pt-32 ${pad}`}>
            <h2 className="heading-2 max-w-[900px]">Közel 250 féléből ez tizenegy</h2>
            <p className="title-2 mt-5 max-w-[520px]">Csomagolva vagy anélkül, szeletelve vagy egészben. Egyedi kérést is vállalunk.</p>
          </div>
          <ul className="wall grout-y grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => (
              <li key={p.id} className="cell loaf p-5 pb-7 sm:p-8">
                <Rise delay={(i % 4) * 70}>
                  <img src={`/pekaru/${p.id}.webp`} alt={p.name} width={640} height={480} loading="lazy" className="w-full" />
                  <h3 className="heading-5 mt-4">{p.name}</h3><p className="body-3 mt-1 text-mute">{p.size}</p>
                </Rise>
              </li>
            ))}
            <li className="flex flex-col justify-end bg-red p-5 pb-7 text-white sm:p-8 md:max-lg:col-span-1">
              <p className="heading-3">A többi az árlistán</p>
              <p className="body-3 mt-3">Az árakról az iroda ad választ.</p>
              <a className="body-1 plain mt-3 hover:!text-white" href={shop.phones[0][1]}>{shop.phones[0][0]}</a>
            </li>
          </ul>
        </section>

        <section id="rendeles">
          <div className={`cell pb-12 pt-24 lg:pt-32 ${pad}`}>
            <h2 className="heading-2">Mennyi kell?</h2>
            <p className="title-2 mt-5 max-w-[520px]">Válassza ki, hová viszik, és húzza a csúszkát. Kiszámoljuk, miből mennyit érdemes rendelni.</p>
          </div>
          <div className="grout-y"><Planner /></div>
        </section>

        <section className="relative overflow-hidden">
          <img src="/kepek/kocsi.webp" alt="Két tele pékségi kocsi egy fehér csempés fal előtt" width={1800} height={900} loading="lazy" className="h-[62svh] min-h-[380px] w-full object-cover lg:h-[88svh]" />
          <div className={`cell py-16 lg:py-24 ${pad}`}>
            <p className="heading-1 max-w-[1240px]">1984 óta sütünk. Hét kemence, hat teherautó, és <span className="text-red">egyetlen szünnap sincs.</span></p>
            <dl className="mt-14 grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_2fr]">
              <dt className="heading-5">Partnereink</dt>
              <dd><ul className="title-2 flex flex-wrap gap-x-8 gap-y-2">{partners.map((p) => <li key={p}>{p}</li>)}</ul></dd>
              <dt className="heading-5">Hogyan dolgozunk</dt>
              <dd className="title-2 max-w-[620px]">Kizárólag hagyományos technológiával, több műszakban. 1999 óta HACCP-előírások szerint.</dd>
            </dl>
          </div>
        </section>

        <section id="kapcsolat" className="wall border-t-4 border-grout lg:grid-cols-2">
          <div className={`bg-red py-20 text-white lg:py-28 ${pad}`}>
            <h2 className="heading-2">Kóstolja meg előbb</h2>
            <p className="title-2 mt-5 max-w-[440px]">Az üzem mellett mintabolt is van, hétfőtől szombatig nyitva. Jöjjön be, és vigyen haza egy cipót.</p>
            <a className="btn white button-lg mt-8" href={shop.map}>Útvonal a Kapu utcába</a>
          </div>
          <div className={`cell py-20 lg:py-28 ${pad}`}>
            <ul className="heading-5 grid gap-6">
              {shop.phones.map(([n, t]) => <li key={n} className="flex items-center gap-4"><Phone size={28} weight="fill" className="shrink-0 text-red" /><a className="plain" href={t}>{n}</a></li>)}
              <li className="flex items-center gap-4"><EnvelopeSimple size={28} weight="fill" className="shrink-0 text-red" /><a className="plain break-all" href={`mailto:${shop.email}`}>{shop.email}</a></li>
              <li className="flex items-center gap-4"><MapPin size={28} weight="fill" className="shrink-0 text-red" />{shop.address}</li>
            </ul>
            <p className="body-3 mt-10 max-w-[420px] text-mute">Az árlistáról telefonon vagy e-mailben érdemes érdeklődni. Budapesten a rendeléstől számítva legkésőbb 24 óra alatt szállítanak.</p>
          </div>
        </section>
      </main>

      <footer className={`grout-y cell py-12 ${pad}`}>
        <p className="body-6 max-w-[860px] text-mute">Nem hivatalos demó, a Kitebright Studio (a Punctum company) készítette. Nem a CIPÓ Kft. üzemelteti, és nem ők rendelték meg. Az adatok a pékség saját honlapjáról származnak. A képeken látható pékáruk nyilvános 3D szkennelések (ambientCG, Poly Haven), nem a Cipó Pékség termékei. A mennyiségek a mi becslésünk. A keresők nem találják meg, kérésre azonnal levesszük.</p>
        <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about-this-demo/">A demóról és az adatkezelésről</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
      </footer>
    </>
  );
}

import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import Finder from "@/components/Finder";
import Stage from "@/components/Stage";
import { Rise, SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { ft, pogacsa, shop, slices } from "@/lib/content";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="paper fixed inset-x-0 top-0 z-50 bg-white">
        <div className={`${wrap} flex items-center justify-between py-2`}>
          <a href="#top" className="heading-5">Daubner</a>
          <div className="flex items-center gap-8">
            <nav aria-label="Főmenü" className="body-1 hidden items-center gap-8 lg:flex">
              <a className="hover:text-berry" href="#tortak">Torták</a><a className="hover:text-berry" href="#pogacsa">Pogácsa</a><a className="hover:text-berry" href="#szeletek">Szeletek</a><a className="hover:text-berry" href="#uzlet">Üzlet és nyitvatartás</a>
            </nav>
            <ModeSwitch />
          </div>
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="tortak" className="paper-up bg-white py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Hányan lesznek?</h2>
            <p className="title-2 mt-6 max-w-[520px]">Húzza el a csúszkát, válasszon ízt, és máris látja, melyik tortából mekkora kell. Az árak tájékoztató jellegűek.</p>
            <div className="mt-14"><Finder /></div>
          </div>
        </section>

        <section className="bg-custard py-24 lg:py-40">
          <div className={wrap}><Tagline className="heading-1 max-w-[1100px]" text="Hétfőn és kedden pihenünk. A hét többi napján reggel kilenctől este hétig van torta." /></div>
        </section>

        <section id="pogacsa" className="on-dark bg-cocoa py-24 text-white lg:py-32">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="heading-2 max-w-[760px]">Aki nem édesszájú, annak pogácsa</h2>
              <p className="title-2 max-w-[340px]">Kilóra mérjük, vendégségbe díszcsomagolásban is kérheti.</p>
            </div>
            <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
              {pogacsa.map(([id, name, price], i) => (
                <li key={id}><Rise delay={(i % 4) * 60}>
                  <img src={`/pogacsa/${id}.webp`} alt={name} width={299} height={208} loading="lazy" className="w-full rounded-3xl" />
                  <h3 className="body-1 mt-4">{name}</h3><p className="body-3 mt-1 text-custard">{ft(price)} / kg</p>
                </Rise></li>
              ))}
            </ul>
          </div>
        </section>

        <section id="szeletek" className="overflow-hidden bg-pistachio pt-24 lg:pt-32">
          <div className={wrap}><h2 className="heading-2">Csak egy szeletet? Azt is</h2></div>
          <ul className="rail mt-14 px-4 pb-24 sm:px-10 lg:pb-32" tabIndex={0} aria-label="Szeletes sütemények, oldalra görgethető">
            {slices.map(([id, name, price]) => (
              <li key={id} className="rounded-3xl bg-white p-5"><img src={`/szeletek/${id}.webp`} alt="" loading="lazy" className="h-[170px] w-full object-contain" /><h3 className="body-1 mt-4">{name}</h3><p className="body-3 mt-1">{ft(price)}</p></li>
            ))}
          </ul>
        </section>

        <section className="bg-berry text-white">
          <div className={`${wrap} grid items-center gap-10 py-24 lg:grid-cols-[1.2fr_1fr] lg:py-32`}>
            <div>
              <h2 className="heading-2">Szilveszterre malac, grillázsból</h2>
              <p className="title-2 mt-6 max-w-[480px]">Dióból és cukorból készül, december 30-tól kapható. A kicsi kb. 15 cm és {ft(1800)}, a nagy kb. 25 cm és {ft(3500)}.</p>
            </div>
            <img src="/malac.webp" alt="Malac formájú diós grillázs, cukormáz felirattal" width={327} height={199} loading="lazy" className="mx-auto w-full max-w-[420px]" />
          </div>
        </section>

        <section id="uzlet" className="py-24 lg:py-32">
          <div className={`${wrap} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
            <div>
              <h2 className="heading-2">Szépvölgyi út 50.</h2>
              <ul className="title-2 mt-10 space-y-4">
                <li className="flex gap-3"><MapPin size={26} weight="fill" className="shrink-0 text-berry" />{shop.address}</li>
                {shop.phones.map(([n, t]) => <li key={n} className="flex gap-3"><Phone size={26} weight="fill" className="shrink-0 text-berry" /><a className="plain" href={t}>{n}</a></li>)}
                <li className="flex gap-3"><EnvelopeSimple size={26} weight="fill" className="shrink-0 text-berry" /><a className="plain break-all" href={`mailto:${shop.email}`}>{shop.email}</a></li>
              </ul>
              <p className="body-3 mt-8 max-w-[440px]">Az e-mailes rendeléseket szerdától vasárnapig dolgozzuk fel. A megrendelt tortát az üzletben lehet átvenni, kártyával is fizethet.</p>
            </div>
            <dl className="self-start rounded-3xl bg-white p-6 sm:p-10">
              {[["Hétfő", "Zárva"], ["Kedd", "Zárva"], ["Szerda", "9:00 – 19:00"], ["Csütörtök", "9:00 – 19:00"], ["Péntek", "9:00 – 19:00"], ["Szombat", "9:00 – 19:00"], ["Vasárnap", "9:00 – 19:00"]].map(([d, h]) => (
                <div key={d} className="heading-5 flex justify-between gap-4 py-2"><dt>{d}</dt><dd className={h === "Zárva" ? "text-berry" : "tabular-nums"}>{h}</dd></div>
              ))}
              <p className="body-3 mt-4">Ünnepek körül eltérő lehet, érdemes telefonálni.</p>
            </dl>
          </div>
        </section>
      </main>

      <footer className="paper-up on-dark bg-cocoa pb-10 pt-16 text-white">
        <div className={wrap}>
          <p className="body-6 max-w-[800px]">Nem hivatalos demó, a Kitebright Studio (a Punctum company) készítette. Nem a Daubner Cukrászda Kft. üzemelteti, és nem a cukrászda rendelte meg. A termékfotók, az árak és az adatok a cukrászda saját honlapjáról származnak, és a tulajdonosukat illetik. A keresők nem találják meg, kérésre azonnal levesszük.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="underline underline-offset-4" href="/about-this-demo/">A demóról és az adatkezelésről</a><a className="underline underline-offset-4" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

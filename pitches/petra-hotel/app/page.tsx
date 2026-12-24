import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import Ask from "@/components/Ask";
import Stage from "@/components/Stage";
import Weave from "@/components/Weave";
import { Rise, SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { faqs, hotel, inRoom } from "@/lib/content";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center">
        <div className="top flex w-full items-center justify-between px-4 py-2 sm:px-10">
          <a href="#top" className="body-1">Petra Hotel</a>
          <div className="flex items-center gap-8">
            <nav aria-label="Főmenü" className="body-6 hidden items-center gap-8 lg:flex">
              <a className="hover:text-rose" href="#szobak">Szobák</a><a className="hover:text-rose" href="#foglalas">Foglalás</a><a className="hover:text-rose" href="#kerdesek">Kérdések</a><a className="hover:text-rose" href="#kapcsolat">Kapcsolat</a>
            </nav>
            <ModeSwitch />
          </div>
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="szobak" className="py-24 lg:py-32">
          <div className={wrap}>
            <div className="grid items-end gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
              <h2 className="heading-2">Tizenegy szoba, tizenegy minta</h2>
              <p className="title-2 text-bone/85">A jordán szőttesek ihlette minták közül egyik sem ismétlődik, ahogy a szobák között sincs két egyforma. Az éles honlapon ide az Önök fotói kerülnek.</p>
            </div>
            <ul className="mt-16 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-11 lg:gap-4">
              {Array.from({ length: 11 }, (_, i) => (
                <li key={i} className={i % 2 ? "lg:mt-10" : ""}><Rise delay={i * 45}><span className="door"><Weave seed={i + 3} /></span><div className="fringe" /></Rise></li>
              ))}
            </ul>
            <ul className="body-3 mt-20 grid gap-x-10 gap-y-4 border-t border-bone/25 pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {inRoom.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
        </section>

        <section className="relative overflow-hidden">
          <img src="/scenes/kapu.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden className="absolute inset-0 bg-night/60" />
          <div className={`${wrap} relative py-32 lg:py-48`}><Tagline className="heading-1 max-w-[1060px]" text="Két belső terasz, egy tetőterasz és egy parkosított udvar. Ki sem kell lépni a házból, hogy máshol legyen." /></div>
        </section>

        <section id="foglalas" className="bg-wine py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Melyik szoba lesz az Öné?</h2>
            <p className="title-2 mt-6 max-w-[560px]">Válasszon szobát, írja be, mikor jönne, és mi megírjuk Ön helyett az e-mailt a hotelnek.</p>
            <div className="mt-14"><Ask /></div>
          </div>
        </section>

        <section id="kerdesek" className="bg-bone py-24 text-night lg:py-32">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
            <h2 className="heading-2">Mielőtt elindul</h2>
            <dl className="border-t border-night/25">
              {faqs.map((f) => <div key={f.q} className="border-b border-night/25 py-8"><dt className="heading-5">{f.q}</dt><dd className="body-3 mt-3 max-w-[60ch]">{f.a}</dd></div>)}
            </dl>
          </div>
        </section>

        <section id="kapcsolat" className="py-24 lg:py-32">
          <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]`}>
            <div>
              <h2 className="heading-2">Várjuk Nyíregyházán</h2>
              <ul className="title-2 mt-10 space-y-5">
                <li className="flex gap-4"><MapPin size={26} weight="fill" className="mt-0.5 shrink-0 text-rose" />{hotel.address}</li>
                <li className="flex gap-4"><Phone size={26} weight="fill" className="mt-0.5 shrink-0 text-rose" /><a className="plain" href={hotel.tel}>{hotel.phone}</a></li>
                <li className="flex gap-4"><EnvelopeSimple size={26} weight="fill" className="mt-0.5 shrink-0 text-rose" /><a className="plain" href={`mailto:${hotel.email}`}>{hotel.email}</a></li>
              </ul>
            </div>
            <div className="mx-auto w-full max-w-[280px]"><span className="door"><Weave seed={21} /></span><div className="fringe" /></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-bone/20 py-10">
        <div className={wrap}>
          <p className="body-6 max-w-[800px] text-bone/80">Nem hivatalos demó, a Kitebright Studio (a Punctum company) készítette. Nem a Petra Hotel üzemelteti, és a hotel nem rendelte meg. Az adatok a hotel saját honlapjáról származnak, a szurdok képét mi készítettük szabadon használható kőzetfotókból (Poly Haven), a mintákat pedig mi rajzoltuk. A keresők nem találják meg, kérésre azonnal levesszük.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about-this-demo/">A demóról és az adatkezelésről</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

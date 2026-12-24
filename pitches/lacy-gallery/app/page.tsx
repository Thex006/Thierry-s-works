import { MapPin, Phone } from "@phosphor-icons/react/dist/ssr";
import Stage from "@/components/Stage";
import TryFrame from "@/components/TryFrame";
import { Rise, SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { art, faqs, press, services, shop, story } from "@/lib/content";

const wrap = "mx-auto max-w-[1320px] px-4 sm:px-10 lg:px-16";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="fixed inset-x-0 top-0 z-50 flex items-start justify-between px-4 pt-4 sm:px-10 lg:px-16">
        <a href="#top" className="plaque px-4 py-2 text-sm font-bold tracking-[0.12em]">LACY GALLERY</a>
        <nav aria-label="Main" className="flex items-start gap-2">
          <div className="plaque button-sm hidden items-center gap-6 px-6 py-[10px] md:flex">
            <a className="hover:underline" href="#try">Try a frame</a>
            <a className="hover:underline" href="#paintings">Paintings</a>
            <a className="hover:underline" href="#visit">Visit</a>
          </div>
          <ModeSwitch />
        </nav>
      </header>

      <main id="main">
        <Stage />

        <section id="try" className="bg-velvet py-20 text-white sm:py-24 lg:py-32">
          <div className={wrap}><TryFrame /></div>
        </section>

        <section className="bg-shop py-24 lg:py-40">
          <div className={wrap}>
            <Tagline className="heading-2 max-w-[1000px]" text="The right frame already exists. It has been waiting longer than you have, and it may be hanging on Westbourne Grove today." />
          </div>
        </section>

        <section className="bg-plaque py-20 lg:py-32">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-24`}>
            <Rise>
              <img src="/shop/shopfront.webp" width={1552} height={1228} alt="The yellow Lacy Gallery shopfront at 203 Westbourne Grove, with frames and easels in the window" className="w-full" />
              <img src="/shop/racks.webp" width={860} height={1600} loading="lazy" alt="Gilt frames stacked on racks inside the gallery" className="mt-4 h-[320px] w-full object-cover" />
            </Rise>
            <div>
              <h2 className="heading-2">From half a stall to a whole shop</h2>
              <dl className="mt-12">
                {story.map((s, i) => (
                  <Rise key={s.when} delay={i * 60} className="grid gap-2 py-6 sm:grid-cols-[180px_1fr]">
                    <dt className="heading-4">{s.when}</dt>
                    <dd className="title-2">{s.text}</dd>
                  </Rise>
                ))}
              </dl>
              <h3 className="heading-4 mt-12">Bring us the picture. We can arrange the rest.</h3>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2">
                {services.map((s) => (
                  <li key={s.title}><p className="heading-6">{s.title}</p><p className="body-3 mt-2">{s.text}</p></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="paintings" className="overflow-hidden bg-[#2f4a4a] py-20 text-white lg:py-32">
          <div className={`${wrap} flex flex-wrap items-end justify-between gap-6`}>
            <h2 className="heading-2 max-w-[680px]">There are pictures too</h2>
            <p className="title-2 max-w-[420px]">Paintings and works on paper by artists from St Petersburg and Siberia, from the 1950s onward.</p>
          </div>
          <div className="rail mt-12 flex items-center gap-8 overflow-x-auto px-4 pb-8 sm:px-10 lg:px-16" tabIndex={0} role="region" aria-label="Paintings, scroll sideways">
            {art.map((a) => <img key={a.id} src={`/art/${a.id}.webp`} alt={a.alt} loading="lazy" className="h-[260px] w-auto max-w-none sm:h-[380px]" />)}
          </div>
        </section>

        <section className="bg-shop py-20 lg:py-32">
          <div className={`${wrap} grid gap-16 lg:grid-cols-[1fr_1.4fr]`}>
            <div>
              <h2 className="heading-2">Before you come in</h2>
              <p className="title-2 mt-8">Written about in {press.slice(0, -1).join(", ")} and {press.at(-1)}.</p>
            </div>
            <div className="space-y-2">
              {faqs.map((f) => (
                <details key={f.q} className="group bg-plaque p-6">
                  <summary className="heading-6 flex cursor-pointer list-none justify-between gap-6 [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="transition-transform duration-500 ease-settle group-open:rotate-45">+</span>
                  </summary>
                  <p className="body-3 mt-3 max-w-[60ch]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="visit" className="relative bg-ink text-white">
          <div className="grid lg:grid-cols-2">
            <div className="px-4 py-20 sm:px-10 lg:py-32 lg:pl-16">
              <h2 className="heading-2">Come and look through a few</h2>
              <p className="title-2 mt-6">{shop.address}</p>
              <table className="mt-8 w-full max-w-[420px] text-left">
                <caption className="sr-only">Opening hours</caption>
                <tbody>{shop.hours.map(([d, h]) => <tr key={d}><th scope="row" className="heading-6 py-2">{d}</th><td className="title-2 py-2 text-right">{h}</td></tr>)}</tbody>
              </table>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href={shop.tel} className="btn light button-md"><Phone size={18} weight="bold" />Call {shop.phone}</a>
                <a href={shop.map} target="_blank" rel="noopener" className="link button-md inline-flex items-center gap-2 py-3"><MapPin size={18} weight="bold" />Get directions</a>
              </div>
            </div>
            <img src="/shop/hang.webp" width={1522} height={1600} loading="lazy" alt="A wall covered in small antique frames" className="h-[420px] w-full object-cover lg:h-full" />
          </div>
        </section>
      </main>

      <footer className="bg-ink px-4 pb-8 pt-12 text-white sm:px-10 lg:px-16">
        <p className="caption-2 max-w-[760px]">
          Unofficial demo by Kitebright Studio, a Punctum company. It is not run by or affiliated with Lacy Gallery. Photos and facts come from the gallery&apos;s own website and a published interview, and belong to their owners. It is hidden from search engines and will be taken down on request.
        </p>
        <p className="caption-2 mt-4 flex gap-6"><a className="link" href="/about-this-demo/">About this demo and privacy</a><a className="link" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
      </footer>
    </>
  );
}

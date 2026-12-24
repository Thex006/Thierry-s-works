import { EnvelopeSimple, Phone } from "@phosphor-icons/react/dist/ssr";
import JobPicker from "@/components/JobPicker";
import Stage from "@/components/Stage";
import { Rise, SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { biz, doors, faqs, schools } from "@/lib/content";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="fixed inset-x-4 top-4 z-50 flex items-start justify-between sm:inset-x-10">
        <a href="#top" className="bar body-1 px-5 py-2">Blackheath Locksmiths</a>
        <div className="flex items-start gap-2">
          <nav aria-label="Main" className="bar body-4 hidden items-center gap-6 px-6 py-[10px] lg:flex">
            <a className="hover:underline" href="#jobs">What we do</a><a className="hover:underline" href="#doors">Doors</a><a className="hover:underline" href="#schools">Schools</a><a className="hover:underline" href="#questions">Questions</a>
          </nav>
          <ModeSwitch />
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="jobs" className="bg-ink py-24 text-white lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2 max-w-[800px]">What needs locking, opening or mending?</h2>
            <div className="mt-16"><JobPicker /></div>
          </div>
        </section>

        <section id="doors" className="overflow-hidden pt-24 lg:pt-32">
          <div className={`${wrap} flex flex-wrap items-end justify-between gap-6`}>
            <h2 className="heading-2 max-w-[640px]">A whole street of front doors</h2>
            <p className="title-2 max-w-[380px]">Hung, fitted and secured by the same team that looks after the locks.</p>
          </div>
          <div className="street mt-16" tabIndex={0} role="region" aria-label="Doors we have fitted, scroll sideways">
            {doors.map(([id, alt]) => <img key={id} src={`/doors/${id}.webp`} alt={alt} loading="lazy" />)}
          </div>
          <div className="h-4 bg-ink" />
        </section>

        <section className="bg-signal py-24 text-white lg:py-40">
          <div className={wrap}><Tagline className="heading-1 max-w-[1100px]" text="Same number. Same standards. The only thing that has changed is that we now come to you." /></div>
        </section>

        <section id="schools" className="py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2 max-w-[760px]">Trusted with every door in the school</h2>
            <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
              {schools.map((s, i) => (
                <Rise key={s.name} delay={i * 80} className={i === 1 ? "md:mt-16" : ""}>
                  <img src={`/work/${s.img}.webp`} alt={`${s.name}, ${s.where}`} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover" />
                  <h3 className="heading-5 mt-5">{s.name}</h3>
                  <p className="title-2 mt-1">{s.what}, {s.where}</p>
                </Rise>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-ink text-white">
          <div className={`${wrap} grid items-center gap-12 py-24 lg:grid-cols-2 lg:gap-20 lg:py-32`}>
            <img src="/work/safe.webp" alt="A strongroom door, closed on the left and with its bolt work showing on the right" loading="lazy" className="w-full rounded-3xl" />
            <div>
              <h2 className="heading-2">From key safes to strongrooms</h2>
              <p className="title-2 mt-6 max-w-[480px]">We supply safes, work on strongrooms and open the ones that will not open. On the metalwork side we make up gates, grilles and railings.</p>
              <div className="mt-10 grid grid-cols-2 gap-4">
                <img src="/work/gates4.webp" alt="Black steel driveway gates" loading="lazy" className="aspect-[4/3] rounded-2xl object-cover" />
                <img src="/work/window_grille.webp" alt="White collapsible grille across a wide window" loading="lazy" className="aspect-[4/3] rounded-2xl object-cover" />
              </div>
            </div>
          </div>
        </section>

        <section id="questions" className="py-24 lg:py-32">
          <div className={`${wrap} max-w-[960px]`}>
            <h2 className="heading-2">Questions since the shop news</h2>
            <div className="mt-12 space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="group rounded-3xl bg-white px-6 py-5">
                  <summary className="heading-6 flex cursor-pointer list-none items-center justify-between gap-6 [&::-webkit-details-marker]:hidden">{f.q}<span aria-hidden className="text-3xl transition-transform duration-500 ease-settle group-open:rotate-45">+</span></summary>
                  <p className="title-2 mt-3 max-w-[60ch]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brass py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Locked out, moving in or tightening up?</h2>
            <a href={biz.tel} className="phone mt-8 block">{biz.phone}</a>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={biz.tel} className="btn button-lg"><Phone size={22} weight="fill" />Call now</a>
              <a href={`mailto:${biz.email}`} className="btn light button-lg"><EnvelopeSimple size={22} weight="fill" />Send an email</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink py-10 text-white">
        <div className={wrap}>
          <p className="body-6 max-w-[760px]">Unofficial demo by Kitebright Studio, a Punctum company. It is not run by or affiliated with Blackheath Locksmiths Ltd. Photos and facts come from the company&apos;s own website and belong to their owners. It is hidden from search engines and will be taken down on request.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="underline underline-offset-4" href="/about-this-demo/">About this demo and privacy</a><a className="underline underline-offset-4" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

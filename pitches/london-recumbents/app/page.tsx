import { EnvelopeSimple, MapPin, Phone, Train } from "@phosphor-icons/react/dist/ssr";
import Planner from "@/components/Planner";
import Stage from "@/components/Stage";
import { Rise, SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { biz, everyone, parks } from "@/lib/content";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="fixed inset-x-4 top-4 z-50 sm:inset-x-10">
        <div className="bar flex items-center justify-between py-2 pl-4 pr-2">
          <a href="#top" className="body-1">London Recumbents</a>
          <div className="flex items-center gap-6">
            <nav aria-label="Main" className="body-6 hidden items-center gap-6 lg:flex">
              <a className="hover:underline" href="#plan">Plan a ride</a><a className="hover:underline" href="#parks">Parks and hours</a><a className="hover:underline" href="#everyone">Cycling for everyone</a><a className="hover:underline" href="#parties">Parties</a>
            </nav>
            <ModeSwitch />
          </div>
        </div>
      </header>

      <main id="main">
        <Stage />

        <div className="road py-4"><div className="lane" /></div>

        <section id="plan" className="on-light bg-mint py-24 text-deep lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2 max-w-[760px]">Who is riding today?</h2>
            <p className="title-2 mt-6 max-w-[520px]">Add everyone up and see which bikes to ask for and what it costs.</p>
            <div className="mt-12"><Planner /></div>
          </div>
        </section>

        <section className="bg-banana py-24 text-deep lg:py-40">
          <div className={wrap}><Tagline className="heading-1 max-w-[1120px]" text="We just love getting people out and about on bikes. We have cycles to suit everyone, so the whole family can enjoy the park together." /></div>
        </section>

        <section id="parks">
          {Object.values(parks).map((p, i) => (
            <div key={p.name} className={`grid lg:grid-cols-2 ${i ? "bg-deep" : "bg-grass"}`}>
              <img src={p.img} alt={p.alt} loading="lazy" className={`h-full min-h-[320px] w-full object-cover lg:min-h-[620px] ${i ? "lg:order-2" : ""}`} />
              <div className="flex flex-col justify-center px-4 py-16 sm:px-10 xl:px-16">
                <h2 className="heading-2">{p.name}</h2>
                <p className="heading-5 mt-4 text-banana">{p.lap} a lap</p>
                <ul className="title-2 mt-8 space-y-4">
                  <li className="flex gap-3"><MapPin size={24} weight="fill" className="mt-0.5 shrink-0" />{p.address}</li>
                  <li className="flex gap-3"><Train size={24} weight="fill" className="mt-0.5 shrink-0" />{p.trains}</li>
                  <li className="flex gap-3"><Phone size={24} weight="fill" className="mt-0.5 shrink-0" /><a className="plain" href={p.tel}>{p.phone}</a></li>
                </ul>
                <p className="body-3 mt-8 max-w-[440px]">£{p.solo} an hour for solo bikes, trikes and recumbents. £{p.duo} an hour for tandems and child carriers.</p>
              </div>
            </div>
          ))}
        </section>

        <section className="on-light bg-white text-deep">
          <div className={`${wrap} grid gap-10 py-24 lg:grid-cols-[1fr_1.2fr] lg:py-32`}>
            <h2 className="heading-2">Open every day but Christmas</h2>
            <dl className="grid gap-8 sm:grid-cols-2">
              <div><dt className="body-1">Most of the year</dt><dd className="heading-3 mt-2">10am to 5.30pm</dd><dd className="title-2 mt-3">Last hire at 4.30pm</dd></div>
              <div><dt className="body-1">In winter</dt><dd className="heading-3 mt-2">Until dusk</dd><dd className="title-2 mt-3">Last hire one hour before dusk, about 3pm in mid December. Call first to check.</dd></div>
            </dl>
          </div>
        </section>

        <section id="everyone" className="on-light bg-mint py-24 text-deep lg:py-32">
          <div className={wrap}>
            <div className="grid items-end gap-10 lg:grid-cols-2">
              <div>
                <h2 className="heading-2">Everyone means everyone</h2>
                <p className="title-2 mt-6 max-w-[520px]">Since 1993 the team has assessed riders with special needs and fitted cycles with the right adaptations. Tell them who is riding and they will advise on what suits.</p>
              </div>
              <img src="/park/duet.webp" alt="Duet bike: a wheelchair seat at the front, a rider behind" width={1440} height={910} loading="lazy" className="w-full rounded-3xl bg-white object-contain p-6" />
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {everyone.map((e, i) => (
                <Rise key={e.name} delay={i * 70}>
                  <img src={`/fleet/${e.img}.webp`} alt={e.alt} width={600} height={400} loading="lazy" className="w-full rounded-2xl" />
                  <h3 className="heading-5 mt-4">{e.name}</h3><p className="title-2">{e.who}</p>
                </Rise>
              ))}
            </div>
          </div>
        </section>

        <section id="parties" className="bg-berry">
          <div className="grid lg:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col justify-center px-4 py-20 sm:px-10 lg:py-32 xl:px-16">
              <h2 className="heading-2 max-w-[560px]">Bring 10 friends. Or 25.</h2>
              <p className="title-2 mt-6 max-w-[460px]">Parties and groups of 10 to 25 can book ahead, and groups of 10 or more get 10% off.</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href={parks.dulwich.tel} className="btn button-lg"><Phone size={22} weight="fill" />{parks.dulwich.phone}</a>
                <a href={biz.mail} className="btn dark button-lg"><EnvelopeSimple size={22} weight="fill" />Email about a party</a>
              </div>
            </div>
            <img src="/park/dog.webp" alt="A curly haired dog in front of a row of red Banana bikes" loading="lazy" className="h-full min-h-[320px] w-full object-cover object-[60%_50%]" />
          </div>
        </section>
        <div className="road py-4"><div className="lane" /></div>
      </main>

      <footer className="bg-deep py-10">
        <div className={wrap}>
          <p className="body-6 max-w-[760px]">Unofficial demo by Kitebright Studio, a Punctum company. It is not run by or affiliated with London Recumbents Ltd. Photos and facts come from the company&apos;s own website and belong to their owners. Prices may have changed. The park behind the 3D bikes is a free photo of Greenwich Park from Poly Haven. The page is hidden from search engines and will be taken down on request.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="underline underline-offset-4" href="/about-this-demo/">About this demo and privacy</a><a className="underline underline-offset-4" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

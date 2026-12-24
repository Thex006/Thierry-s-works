import Finishes from "@/components/Finishes";
import Planner from "@/components/Planner";
import Stage from "@/components/Stage";
import { SmoothScroll } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { mailto, steps, studio } from "@/lib/content";

const wrap = "mx-auto max-w-[1480px] px-6 sm:px-10";
const meet = mailto("A first meeting", "Hello Mark,\n\nI'd like to book a first meeting at the showroom.\n\nThe room:\nWhen suits me:\nMy phone number:\n");

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="top fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-6 sm:px-10">
        <a href="#top" className="logo">Mark Nicholas Design</a>
        <div className="flex items-center gap-8">
          <nav aria-label="Main" className="body-1 hidden items-center gap-8 lg:flex"><a className="nav" href="#finishes">Finishes</a><a className="nav" href="#island">Island planner</a><a className="nav" href="#steps">How it works</a><a className="nav" href="#visit">Showroom</a></nav>
          <ModeSwitch />
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="finishes" className="border-t border-blue"><h2 className="sr-only">Choose your finishes</h2><Finishes /></section>

        <section id="island" className="py-20 lg:py-24">
          <div className={wrap}>
            <h2 className="heading-1 mb-8">Will an island fit?</h2>
            <Planner />
            <p className="body-6 mt-4 text-mute">A rule of thumb for a rectangular room. Your designer measures the real one.</p>
          </div>
        </section>

        <section id="steps" className="pb-24 pt-8 lg:pb-32">
          <div className={wrap}>
            <h2 className="heading-1 mb-12 max-w-[900px]">One designer, from the first meeting to the last fitting</h2>
            <ol className="steps">
              {steps.map((s, i) => (
                <li key={s.title}><span className="heading-3 num">{i + 1}</span><h3 className="heading-3">{s.title}</h3><p className="body-3">{s.text}</p><p className="body-1 where">{s.where}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section id="visit" className="sheet flip border-y border-blue">
          <div className="sheet-text">
            <h2 className="heading-1">Come and see it in Angel</h2>
            <address className="title-2 mt-6 not-italic"><a className="plain" href={studio.map}>{studio.address}</a><br /><a className="plain" href={studio.phone[1]}>{studio.phone[0]}</a><br /><a className="plain" href={`mailto:${studio.email}`}>{studio.email}</a></address>
            <p className="title-2 mt-6 max-w-[400px] text-mute">Bathrooms, bedrooms and living rooms too, and one-off pieces made for a single room.</p>
            <div className="mt-8"><a className="btn button-lg" href={meet}>Book a first meeting</a></div>
          </div>
          <div className="sheet-pic"><img src="/flat/stop-3.webp" alt="A brass tap over a steel sink set in pale veined stone" width={1680} height={1120} loading="lazy" className="absolute inset-0 size-full object-cover" /></div>
        </section>
      </main>

      <footer className="py-12">
        <div className={wrap}>
          <p className="body-6 max-w-[860px] text-mute">Built for Mark Nicholas Design by Kitebright Studio, a Punctum company. This page is unofficial: Mark Nicholas Design Ltd does not run it and did not ask for it. The kitchen is our own 3D model, not one of their projects, and the finishes are examples, not their range. Hidden from search engines, and removed as soon as you ask.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about/">About this page and your data</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

import { Rise, SmoothScroll } from "@/components/Motion";
import { Hours } from "@/components/OpenNow";
import Planner from "@/components/Planner";
import Stage from "@/components/Stage";
import { shop } from "@/lib/content";
import { ModeSwitch } from "@/lib/mode";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10 xl:px-16";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="top fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-4 sm:px-10 xl:px-16">
        <a href="#top" className="logo">Husseys<span className="max-sm:hidden"> of Wapping Lane</span></a>
        <div className="flex items-center gap-8">
          <nav aria-label="Main" className="body-1 hidden items-center gap-8 lg:flex"><a className="nav" href="#roast">Plan a roast</a><a className="nav" href="#party">Parties</a><a className="nav" href="#open">Opening hours</a></nav>
          <ModeSwitch />
        </div>
      </header>
      <main id="main">
        <Stage />
        <section id="roast" className="pb-20 pt-24 lg:pb-28">
          <div className={wrap}>
            <Rise><h2 className="heading-1 mb-8">How big a joint do you need?</h2></Rise>
            <Planner />
            <p className="body-6 mt-4 max-w-[760px]">A guide for a medium roast. Ovens differ, so check the middle before you serve, and ask at the counter if you&apos;re not sure.</p>
          </div>
        </section>
        <section id="party" className="bg-green text-white">
          <div className={`${wrap} grid items-center gap-10 py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-24`}>
            <Rise><img src="/pics/platter.webp" alt="Two chicken and vegetable skewers on a white plate" width={1400} height={794} loading="lazy" className="w-full" /></Rise>
            <Rise>
              <h2 className="heading-1">Feeding a crowd?</h2>
              <p className="title-1 mt-6 max-w-[520px]">Sandwich platters for five, or a full buffet for 150. Hog roasts and barbecues too, with cooks to run them if you&apos;d rather sit down.</p>
              <a href={shop.phone[1]} className="btn pink button-lg mt-8">Call {shop.phone[0]}</a>
            </Rise>
          </div>
        </section>
        <section id="open" className="bg-white">
          <div className={`${wrap} py-20 lg:py-28`}>
            <h2 className="heading-1 mb-10">When to pop in</h2>
            <Hours />
            <address className="heading-5 mt-14 flex flex-wrap gap-x-12 gap-y-4 not-italic"><a className="plain" href={shop.map}>{shop.address}</a><a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a><a className="plain" href={`mailto:${shop.email}`}>{shop.email}</a></address>
          </div>
        </section>
      </main>
      <footer className={`${wrap} py-12`}>
        <p className="body-6 max-w-[900px]">Unofficial demo by Kitebright Studio, a Punctum company. Husseys does not run this page and did not commission it. The food is stock photos and free 3D scans, not their own meat, and the roasting guide is ours. Opening hours were copied from their website on 24 December 2026, so please ring before you travel. Hidden from search engines, and removed as soon as you ask.</p>
        <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about-this-demo/">About this demo and your data</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
      </footer>
    </>
  );
}

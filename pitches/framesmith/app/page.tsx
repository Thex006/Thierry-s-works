import Framer from "@/components/Framer";
import OpenNow from "@/components/OpenNow";
import Stage from "@/components/Stage";
import { SmoothScroll, Tagline } from "@/components/Motion";
import { ModeSwitch } from "@/lib/mode";
import { shop } from "@/lib/content";

const wrap = "mx-auto max-w-[1400px] px-6 sm:px-14";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      {/* The whole page sits in a mount, like a print. The top edge doubles as the menu. */}
      <div aria-hidden className="passe" />
      <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-6 sm:px-14">
        <a href="#top" className="logo">Framesmith</a>
        <div className="flex items-center gap-8">
          <nav aria-label="Main" className="body-1 hidden items-center gap-8 md:flex"><a className="nav" href="#try">Try a frame</a><a className="nav" href="#visit">Visit</a><a className="nav" href={shop.phone[1]}>{shop.phone[0]}</a></nav>
          <ModeSwitch />
        </div>
      </header>

      <main id="main">
        <Stage />

        <section id="try" className="py-24 lg:py-32">
          <div className={wrap}>
            <h2 className="heading-2">Try it on your picture</h2>
            <p className="title-2 mb-12 mt-5 max-w-[520px] text-mute">Pick a painting or add your own photo, then change the wood, the mount and the wall.</p>
            <Framer />
          </div>
        </section>

        <section className="py-24 lg:py-40">
          <div className={wrap}><Tagline className="heading-1 max-w-[1080px]" text="That print has been rolled up in a tube since you bought it. The tube is not a frame. Bring it to Earls Court, unroll it on the counter, and let's see what suits it." /></div>
        </section>

        <section id="visit" className="pb-24 lg:pb-32">
          <div className={wrap}>
            <img src="/samples.webp" alt="A wall of corner samples in oak, walnut, mahogany, black, white and gold" width={1400} height={590} loading="lazy" className="w-full" />
            <div className="mt-12 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <h2 className="heading-2">Bring it in</h2>
                <p className="title-2 mt-5 max-w-[460px]">No appointment, and the quote is free. Come with your artwork and we'll go through what we can do with it.</p>
                <div className="mt-8 flex flex-wrap gap-3"><a className="btn button-lg" href={shop.map}>Get directions</a><a className="btn line button-lg" href={shop.phone[1]}>Call {shop.phone[0]}</a></div>
              </div>
              <dl className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1">
                <div><dt className="title-3 text-mute">Open</dt><dd className="heading-5 mt-1">Tuesday to Saturday, 10am to 5pm</dd><dd className="mt-1"><OpenNow /></dd></div>
                <div><dt className="title-3 text-mute">Shop</dt><dd className="heading-5 mt-1"><a className="plain" href={shop.map}>{shop.address}</a></dd></div>
                <div><dt className="title-3 text-mute">Email</dt><dd className="heading-5 mt-1"><a className="plain" href={`mailto:${shop.email}`}>{shop.email}</a></dd></div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="pb-14 pt-6">
        <div className={wrap}>
          <p className="body-6 max-w-[820px] text-mute">Unofficial demo by Kitebright Studio, a Punctum company. Fix a Frame Ltd does not run this page and did not commission it. Paintings: The Metropolitan Museum of Art, public domain. The frames and samples are our own models, not the shop's stock. Hidden from search engines, and removed as soon as you ask.</p>
          <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about-this-demo/">About this demo and your data</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
        </div>
      </footer>
    </>
  );
}

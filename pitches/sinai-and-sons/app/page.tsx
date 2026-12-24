import { Rise, SmoothScroll } from "@/components/Motion";
import Stage from "@/components/Stage";
import Yours from "@/components/Yours";
import { shop } from "@/lib/content";
import { ModeSwitch } from "@/lib/mode";

const wrap = "mx-auto max-w-[1400px] px-4 sm:px-10 xl:px-16";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <header className="top fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-4 sm:px-10 xl:px-16">
        <a href="#top" className="logo">Sinai and Sons</a>
        <div className="flex items-center gap-8">
          <nav aria-label="Main" className="body-1 hidden items-center gap-8 md:flex"><a className="nav" href="#yours">Show us a piece</a><a className="nav" href="#brothers">The brothers</a><a className="nav" href="#visit">Visit</a></nav>
          <ModeSwitch />
        </div>
      </header>
      <main id="main">
        <Stage />
        <section id="yours" className="pb-20 pt-24 lg:pb-28">
          <div className={wrap}>
            <Rise><h2 className="heading-1 mb-10 max-w-[900px]">Got something unusual at home?</h2></Rise>
            <Yours />
          </div>
        </section>
        <section id="brothers" className="pb-20 lg:pb-28">
          <div className={`${wrap} grid items-end gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16`}>
            <Rise><img src="/pics/snakeshead.webp" alt="Snakeshead, a printed cotton by William Morris with red and gold flowers on dark blue" width={1400} height={1114} loading="lazy" className="w-full" /></Rise>
            <Rise>
              <h2 className="heading-1">Two brothers, two centuries</h2>
              <p className="title-2 mt-6 max-w-[520px]">Raphael spent seven years at Christie&apos;s as a specialist in 20th century decorative arts. Joshua worked with a private dealer and collector of 19th century pieces.</p>
              <p className="title-2 mt-4 max-w-[520px]">After New York they came home to London and, encouraged by their father Eli, opened a gallery together.</p>
            </Rise>
          </div>
        </section>
        <section id="visit" className="bg-deep text-white">
          <div className={`${wrap} grid gap-10 py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-28`}>
            <h2 className="heading-1">Come and turn it over</h2>
            <div>
              <address className="heading-5 not-italic leading-loose"><a className="plain" href={shop.map}>{shop.address}</a><br /><a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a><br /><a className="plain" href={`mailto:${shop.email}`}>{shop.email}</a></address>
              <p className="title-2 mt-6">Please ring before you travel.</p>
            </div>
          </div>
        </section>
      </main>
      <footer className={`${wrap} py-12`}>
        <p className="body-6 max-w-[900px]">Unofficial demo by Kitebright Studio, a Punctum company. Sinai and Sons does not run this page and did not commission it. The four pieces on the shelf are free 3D scans, not their stock, and the photo tips are ours. Textiles: Peacock and Dragon and Snakeshead by William Morris, photos from the Art Institute of Chicago (CC0). Hidden from search engines, and removed as soon as you ask.</p>
        <p className="body-6 mt-4 flex flex-wrap gap-6"><a className="plain" href="/about-this-demo/">About this demo and your data</a><a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a></p>
      </footer>
    </>
  );
}

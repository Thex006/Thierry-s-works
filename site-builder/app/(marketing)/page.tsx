import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChartLineUp, DeviceMobile, EnvelopeSimple, Globe, ClockCounterClockwise } from "@phosphor-icons/react/dist/ssr";
import { Hero } from "@/components/marketing/Hero";
import { Tagline } from "@/components/marketing/Tagline";
import { EditorDemo } from "@/components/marketing/EditorDemo";
import { Pricing } from "@/components/marketing/Pricing";
import { TEMPLATES } from "@/lib/templates";
import { currentUser } from "@/lib/auth";

export default async function Home() {
  const user = await currentUser();
  return (
    <>
      <Hero />

      <section className="mx-auto max-w-[1320px] px-6 py-32 md:px-10 md:py-48">
        <div className="max-w-[1100px]">
          <Tagline
            text="Most small businesses lose customers to a website that looks unfinished. Plinth gives you one that looks designed, and you can still change the prices yourself on a Sunday night."
            accent={["designed,", "yourself"]}
          />
        </div>
      </section>

      <section id="editor" className="mx-auto max-w-[1320px] scroll-mt-24 px-6 pb-32 md:px-10">
        <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end">
          <h2 data-reveal className="text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Edit it like a document</h2>
          <p data-reveal style={{ ["--d" as string]: "100ms" }} className="max-w-[46ch] text-[17px] leading-relaxed text-ink-2 md:justify-self-end">
            Click a headline and type. Swap the colours, the fonts and the corners in one click, and flip to phone view to see exactly what customers see. This is the real editor, try it.
          </p>
        </div>
        <div data-reveal>
          <EditorDemo />
        </div>
      </section>

      <section className="bg-white py-32">
        <div className="mx-auto max-w-[1320px] px-6 md:px-10">
          <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 data-reveal className="max-w-[16ch] text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Start from a site made for your trade</h2>
            <Link data-reveal href="/templates" className="btn btn-ghost self-start md:self-auto">All templates <ArrowRight size={16} weight="bold" /></Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.map((t, i) => (
              <Link key={t.id} href={`/templates/${t.id}`} data-reveal style={{ ["--d" as string]: `${(i % 3) * 80}ms` }} className="lift zoom-img group block rounded-[24px] bg-porcelain p-3">
                <div className="aspect-[16/10] overflow-hidden rounded-[16px] bg-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/shots/${t.id}.jpg`} alt={`${t.name} template, ${t.niche}`} className="h-full w-full object-cover object-top" loading="lazy" />
                </div>
                <div className="flex items-center justify-between px-2 pb-1 pt-4">
                  <div>
                    <p className="text-lg font-semibold">{t.name}</p>
                    <p className="text-sm text-ink-3">{t.niche}</p>
                  </div>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white transition-colors group-hover:bg-cobalt group-hover:text-white">
                    <ArrowUpRight size={18} weight="bold" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-32 md:px-10">
        <h2 data-reveal className="max-w-[18ch] text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Three steps between you and a live site</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Step n="01" title="Pick a template" body="Six starting points, each written for a real kind of business, with sections for prices, hours and bookings already in place." d={0}>
            <div className="relative h-40">
              {["fade", "still", "crumb"].map((id, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={id} src={`/shots/${id}.jpg`} alt="" className="absolute left-1/2 top-1/2 w-[70%] rounded-xl shadow-lg ring-1 ring-black/5 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-0" style={{ transform: `translate(-50%, -50%) rotate(${(i - 1) * 7}deg) translateX(${(i - 1) * 18}px)` }} />
              ))}
            </div>
          </Step>
          <Step n="02" title="Make it yours" body="Type over the words, drop in your own photos, set your colours. Every change saves itself, and phone view is one click away." d={80}>
            <div className="flex h-40 flex-col justify-center gap-3 rounded-2xl bg-white p-5">
              <p className="text-2xl font-semibold tracking-tight">
                Bread worth <span className="rounded bg-cobalt-tint px-1 shadow-[0_0_0_2px_var(--color-cobalt)]">getting up early</span> for
              </p>
              <div className="flex gap-2">
                {["#B4532A", "#3F6B45", "#2F3DFF", "#17120E"].map((c) => (
                  <span key={c} className="h-6 w-6 rounded-full ring-2 ring-white" style={{ background: c, boxShadow: "0 0 0 1px var(--color-line)" }} />
                ))}
              </div>
            </div>
          </Step>
          <Step n="03" title="Publish" body="Choose a plan when you are happy with it. Your site goes live in seconds with a contact form that lands in your Plinth inbox." d={160}>
            <div className="flex h-40 flex-col justify-center gap-3 rounded-2xl bg-white p-5">
              <div className="flex items-center gap-2 rounded-full bg-porcelain px-4 py-2 text-sm">
                <Globe size={16} className="text-ink-3" /> plinth.site/<span className="font-semibold">crumb-and-rye</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#138a4b]">
                <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#21c26b] opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#21c26b]" /></span>
                Live now
              </div>
            </div>
          </Step>
        </div>
      </section>

      <section className="bg-ink py-32 text-white">
        <div className="mx-auto max-w-[1320px] px-6 md:px-10">
          <h2 data-reveal className="max-w-[20ch] text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Everything a local business site needs, nothing it does not</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-6">
            <Feature className="md:col-span-3" icon={<EnvelopeSimple size={22} />} title="Messages land in your inbox" body="Every published site has a working contact form. New messages show up in your dashboard, marked unread.">
              <div className="mt-6 space-y-2">
                {[["Anna K", "Can you do a birthday cake for Saturday"], ["Marco", "Do you open on public holidays"], ["Julia", "Gluten free options this week"]].map(([n, m], i) => (
                  <div key={n} className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-cobalt" : "bg-transparent"}`} />
                    <span className="w-16 shrink-0 font-semibold">{n}</span>
                    <span className="truncate text-white/60">{m}</span>
                  </div>
                ))}
              </div>
            </Feature>
            <Feature className="md:col-span-3" icon={<DeviceMobile size={22} />} title="Right on every phone" body="Layouts reflow for small screens on their own. You check it in the editor before anyone else sees it.">
              <div className="mt-6 flex justify-center gap-4">
                {["wildstem", "clearview"].map((id) => (
                  <div key={id} className="h-44 w-24 overflow-hidden rounded-[18px] ring-4 ring-white/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/shots/${id}-phone.jpg`} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
                  </div>
                ))}
              </div>
            </Feature>
            <Feature className="md:col-span-2" icon={<ChartLineUp size={22} />} title="Visitor count" body="See how many people opened your site, without cookie banners or tracking scripts." />
            <Feature className="md:col-span-2" icon={<Globe size={22} />} title="Your own address" body="A free plinth.site address on every paid plan, and your own domain on Studio and Agency." />
            <Feature className="md:col-span-2" icon={<ClockCounterClockwise size={22} />} title="Undo anything" body="Changes save as you go and undo steps back through every edit, so trying an idea costs nothing." />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-6 py-32 md:px-10">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <h2 data-reveal className="text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Made for people who run things</h2>
            <p data-reveal style={{ ["--d" as string]: "100ms" }} className="mt-6 max-w-[42ch] text-[17px] leading-relaxed text-ink-2">
              Bakers, barbers, florists, dentists, studio owners. People who would rather be serving customers than learning web design. Plinth keeps the hard parts out of sight and leaves you the words and the photos.
            </p>
            <Link data-reveal href="/signup" className="btn btn-primary mt-8">Build yours free <ArrowRight size={16} weight="bold" /></Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[2, 7, 4, 9, 8, 3].map((n, i) => (
              <div key={n} data-reveal style={{ ["--d" as string]: `${i * 60}ms` }} className={`zoom-img overflow-hidden rounded-[20px] ${i % 3 === 1 ? "translate-y-8" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/photos/owner-${n}.jpg`} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-24 bg-white py-32">
        <div className="mx-auto max-w-[1320px] px-6 md:px-10">
          <h2 data-reveal className="mx-auto max-w-[18ch] text-center text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Build for free, pay when you go live</h2>
          <p data-reveal className="mx-auto mt-6 max-w-[50ch] text-center text-[17px] text-ink-2">No card to start. Every plan includes hosting, security updates and every template.</p>
          <div className="mt-12">
            <Pricing signedIn={!!user} />
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-[1000px] scroll-mt-24 px-6 py-32 md:px-10">
        <h2 data-reveal className="text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] md:text-[60px]">Questions</h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-6" data-reveal>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-semibold">
                {q}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-xl transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="px-6 pb-24 md:px-10">
        <div className="mx-auto max-w-[1320px] rounded-[32px] bg-cobalt px-8 py-20 text-center text-white md:py-28">
          <h2 data-reveal className="mx-auto max-w-[16ch] text-[44px] font-semibold leading-[1] tracking-[-0.035em] md:text-[76px]">Your street has a shop, now give it a site</h2>
          <div data-reveal className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn bg-white text-ink">Start building free <ArrowRight size={18} weight="bold" /></Link>
            <Link href="/templates" className="btn bg-white/10 text-white">Browse templates</Link>
          </div>
        </div>
      </section>
    </>
  );
}

const FAQ: [string, string][] = [
  ["Do I need to know anything about websites", "No. If you can edit a document you can use Plinth. You click on the text you want to change and type, and pick photos from a library or upload your own."],
  ["What does the free plan include", "Everything except going live. Build as many as two sites, use every template and preview on desktop and phone. When you want the world to see it, pick a paid plan."],
  ["Can I cancel", "Yes, any time from the billing page. Your site stays live until the end of the period you paid for, then goes back to draft. Nothing is deleted."],
  ["Can I use my own domain", "Studio and Agency plans connect a domain you already own. Every paid plan also gets a free plinth.site address."],
  ["Where do contact form messages go", "Straight into the inbox in your dashboard, with the sender's name and email so you can reply from your own mail."],
  ["I build sites for clients, which plan fits", "Agency. Build as many sites as you like and hand each one to its owner when it is done."],
];

function Step({ n, title, body, d, children }: { n: string; title: string; body: string; d: number; children: React.ReactNode }) {
  return (
    <div data-reveal style={{ ["--d" as string]: `${d}ms` }} className="lift group flex flex-col rounded-[24px] bg-cobalt-tint/60 p-6">
      {children}
      <p className="mt-8 text-sm font-semibold text-cobalt">{n}</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{body}</p>
    </div>
  );
}

function Feature({ icon, title, body, className = "", children }: { icon: React.ReactNode; title: string; body: string; className?: string; children?: React.ReactNode }) {
  return (
    <div data-reveal className={`rounded-[24px] bg-night-2 p-6 ${className}`}>
      <span className="grid h-11 w-11 place-items-center rounded-full bg-cobalt text-white">{icon}</span>
      <h3 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-white/60">{body}</p>
      {children}
    </div>
  );
}

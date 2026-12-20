import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { TEMPLATES } from "@/lib/templates";

export const metadata = { title: "Templates" };

export default function Templates() {
  return (
    <section className="mx-auto max-w-[1320px] px-6 pb-32 pt-40 md:px-10">
      <h1 data-enter className="max-w-[14ch] text-[44px] font-semibold leading-[1] tracking-[-0.035em] md:text-[72px]">Templates made for real trades</h1>
      <p data-enter style={{ ["--d" as string]: "100ms" }} className="mt-6 max-w-[52ch] text-[17px] text-ink-2">Each one comes with the sections that kind of business actually needs. Open any of them to click around the full site, then make it yours.</p>
      <div className="mt-16 grid gap-x-6 gap-y-14 md:grid-cols-2">
        {TEMPLATES.map((t, i) => (
          <Link key={t.id} href={`/templates/${t.id}`} data-reveal style={{ ["--d" as string]: `${(i % 2) * 80}ms` }} className="group block">
            <div className="lift zoom-img relative overflow-hidden rounded-[24px] bg-white p-3">
              <div className="aspect-[16/10] overflow-hidden rounded-[16px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/shots/${t.id}.jpg`} alt={`${t.name}, a template for a ${t.niche.toLowerCase()}`} className="h-full w-full object-cover object-top" loading="lazy" />
              </div>
              <div className="absolute bottom-6 right-6 h-[46%] w-[22%] overflow-hidden rounded-[18px] shadow-2xl ring-4 ring-ink transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/shots/${t.id}-phone.jpg`} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
              </div>
            </div>
            <div className="mt-5 flex items-start justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-cobalt">{t.niche}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">{t.name}</h2>
                <p className="mt-1 max-w-[46ch] text-[15px] text-ink-2">{t.summary}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white transition-colors group-hover:bg-cobalt group-hover:text-white"><ArrowUpRight size={18} weight="bold" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

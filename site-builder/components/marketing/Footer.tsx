import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-6 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Logo light />
          <p className="mt-4 max-w-[32ch] text-[15px] text-white/60">Websites for the businesses that keep a street alive. Built in your browser, hosted by us.</p>
        </div>
        <FooterCol title="Product" links={[["Templates", "/templates"], ["Pricing", "/pricing"], ["Editor", "/#editor"], ["Questions", "/#faq"]]} />
        <FooterCol title="Account" links={[["Start free", "/signup"], ["Log in", "/login"], ["Dashboard", "/app"], ["Billing", "/app/billing"]]} />
        <FooterCol title="Legal" links={[["Privacy", "/legal/privacy"], ["Terms", "/legal/terms"]]} />
      </div>
      <div className="mx-auto flex max-w-[1320px] flex-col gap-2 border-t border-white/10 px-6 py-6 text-[13px] text-white/45 md:flex-row md:justify-between md:px-10">
        <p>© {new Date().getFullYear()} Plinth. A concept product demo.</p>
        <p>Photographs from Unsplash, used under the Unsplash licence.</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/40">{title}</p>
      <ul className="mt-4 space-y-3 text-[15px]">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="text-white/80 transition-colors hover:text-white">{l}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

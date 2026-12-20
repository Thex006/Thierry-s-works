"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { List, X } from "@phosphor-icons/react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/#editor", label: "Editor" },
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "Questions" },
];

export function Nav({ signedIn }: { signedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-[var(--ease-out-soft)] ${
          scrolled ? "border-b border-line bg-porcelain/85 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <div className={`mx-auto flex max-w-[1320px] items-center justify-between px-6 transition-all duration-300 md:px-10 ${scrolled ? "h-16" : "h-20"}`}>
          <Link href="/" aria-label="Plinth home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-8 text-[15px] text-ink-2 md:flex">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="relative transition-colors hover:text-ink after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-300 hover:after:scale-x-100">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            {signedIn ? (
              <Link href="/app" className="btn btn-primary btn-sm">Open dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-sm text-ink-2 hover:text-ink">Log in</Link>
                <Link href="/signup" className="btn btn-primary btn-sm">Start free</Link>
              </>
            )}
          </div>
          <button className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-[inset_0_0_0_1px_var(--color-line)] md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
            <List size={20} />
          </button>
        </div>
      </header>

      <div className={`fixed inset-0 z-[60] flex flex-col bg-ink px-6 pb-10 pt-5 text-white transition-opacity duration-300 md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={!open}>
        <div className="flex items-center justify-between">
          <Logo light />
          <button className="grid h-11 w-11 place-items-center rounded-full bg-white/10" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className="mt-16 flex flex-col gap-2">
          {[...LINKS, signedIn ? { href: "/app", label: "Dashboard" } : { href: "/login", label: "Log in" }].map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-5xl font-semibold tracking-tight transition-all duration-500 ease-[var(--ease-out-soft)]"
              style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms", transform: open ? "none" : "translateY(32px)", opacity: open ? 1 : 0 }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/signup" onClick={() => setOpen(false)} className="btn btn-primary mt-auto w-full">Start free</Link>
      </div>
    </>
  );
}

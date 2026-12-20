"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { SafeBoundary } from "./SafeBoundary";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function Hero() {
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const copy = useRef<HTMLDivElement>(null);
  const after = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = Math.min(Math.max(-r.top / Math.max(total, 1), 0), 1);
      progress.current = p;
      if (copy.current) {
        copy.current.style.opacity = String(1 - Math.min(p * 2.2, 1));
        copy.current.style.transform = `translateY(${-p * 80}px)`;
      }
      if (stage.current && window.innerWidth < 768) {
        stage.current.style.transform = `translateY(${-ease(p) * 24}vh)`;
      }
      if (after.current) {
        const k = Math.min(Math.max((p - 0.55) / 0.3, 0), 1);
        after.current.style.opacity = String(k);
        after.current.style.transform = `translateY(${(1 - k) * 32}px)`;
      }
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <section ref={wrap} className="relative h-[220vh]" aria-label="Plinth">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={stage} className="absolute inset-0 top-[40vh] md:top-[18vh]">
          <SafeBoundary>
            <HeroScene progress={progress} />
          </SafeBoundary>
        </div>
        <div ref={after} className="pointer-events-none absolute inset-x-0 top-28 z-10 px-6 text-center opacity-0">
          <p className="text-[28px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[44px]">Six trades, six finished sites</p>
          <p className="mx-auto mt-3 max-w-[44ch] text-[15px] text-ink-2 md:text-[17px]">Each template comes with real sections for prices, hours and bookings. Yours to rewrite.</p>
        </div>
        <div ref={copy} className="pointer-events-none relative mx-auto max-w-[1320px] px-6 pt-28 md:px-10 md:pt-32">
          <div className="grid gap-6 md:grid-cols-[1.25fr_1fr] md:items-end">
            <h1 data-enter className="max-w-[680px] text-[44px] font-semibold leading-[0.98] tracking-[-0.035em] md:text-[76px]">
              Websites that look hired, built by you
            </h1>
            <div data-enter style={{ ["--d" as string]: "150ms" }} className="pointer-events-auto md:pb-2">
              <p className="max-w-[42ch] text-[17px] leading-relaxed text-ink-2">
                Pick a template made for your trade, change every word and photo right on the page, and go live when it feels ready. Start free, pay only when you publish.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/signup" className="btn btn-primary">
                  Start building free <ArrowRight size={18} weight="bold" />
                </Link>
                <Link href="/templates" className="btn btn-ghost">See the templates</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

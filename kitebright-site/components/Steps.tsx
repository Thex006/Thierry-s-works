"use client";

import { useEffect, useRef } from "react";
import type { Copy } from "@/lib/copy";

/** Where the string passes each step, as a share of its width and in pixels. */
const KNOTS = [[0.075, 60], [0.4, 70], [0.725, 90]];
const BOWS = ["#e07a52", "#191a36", "#2f7fdb"];

/** The kite string runs through the three steps and is let out as the section scrolls by. */
export function Steps({ copy }: { copy: Copy["steps"] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = root.current!;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = node.getBoundingClientRect();
      const done = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - box.top) / (box.height * 0.9)));
      node.style.setProperty("--string", `${((1 - done) * 100).toFixed(2)}%`);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener("scroll", onScroll, { passive: true });
      else window.removeEventListener("scroll", onScroll);
      onScroll();
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={root} id="how" className="relative overflow-x-clip bg-straw text-night">
      <div className="wrap flex flex-col justify-center py-24 lg:min-h-svh">
        <h2 className="heading-2 max-w-[680px]">{copy.h2}</h2>
        <div className="relative mt-12 lg:mt-24">
          <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className="absolute -left-20 top-0 hidden h-40 w-[calc(100%+160px)] lg:block" style={{ clipPath: "inset(0 var(--string, 0%) 0 0)" }} aria-hidden="true">
            <path d="M0 130C20 90 50 60 90 60S360 150 480 70 780 20 870 90 1110 140 1200 40" fill="none" stroke="#191a36" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
          {copy.items.map((item, i) => (
            <svg key={item.title} viewBox="-24 -16 48 32" className="absolute hidden h-9 w-14 -translate-x-1/2 -translate-y-1/2 lg:block" style={{ left: `calc(${KNOTS[i][0]} * (100% + 160px) - 80px)`, top: KNOTS[i][1] }} aria-hidden="true">
              <path d="M0 0-22-14V14L22-14V14Z" fill={BOWS[i]} />
            </svg>
          ))}
          <span className="absolute bottom-0 left-[21px] top-0 w-[3px] bg-night lg:hidden" style={{ clipPath: "inset(0 0 var(--string, 0%) 0)" }} aria-hidden="true" />
          <ol className="relative grid gap-12 lg:grid-cols-3 lg:gap-12 lg:pt-48">
            {copy.items.map((item, i) => (
              <li key={item.title} className="relative pl-16 lg:pl-0">
                <svg viewBox="-24 -16 48 32" className="absolute left-0 top-0 h-7 w-11 lg:hidden" aria-hidden="true">
                  <path d="M0 0-22-14V14L22-14V14Z" fill={BOWS[i]} />
                </svg>
                <h3 className="heading-3">{item.title}</h3>
                <p className="lead mt-3 max-w-[400px]">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

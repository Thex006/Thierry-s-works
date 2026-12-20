"use client";

import { useEffect, useRef } from "react";

// Words go from 30% to full colour one by one as the line scrolls through.
export function Tagline({ text, accent = [] }: { text: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("span[data-w]"));
    const on = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.45), 0), 1);
      const lit = p * spans.length;
      spans.forEach((s, i) => {
        const o = Math.min(Math.max(lit - i, 0), 1);
        s.style.opacity = String(0.3 + o * 0.7);
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <p ref={ref} className="text-[32px] font-semibold leading-[1.12] tracking-[-0.025em] md:text-[56px]">
      {words.map((w, i) => (
        <span key={i} data-w style={{ opacity: 0.3, transition: "opacity 0.2s linear" }} className={accent.includes(w) ? "text-cobalt" : undefined}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

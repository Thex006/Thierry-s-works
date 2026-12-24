"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, anchors: { offset: -16 } });
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    });
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);
  return null;
}

export function Rise({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`rise ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export function Tagline({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -38% 0px" });
    ref.current?.querySelectorAll(".word").forEach((w, i) => { (w as HTMLElement).style.transitionDelay = `${(i % 7) * 70}ms`; io.observe(w); });
    return () => io.disconnect();
  }, []);
  return <p ref={ref} className={className}>{text.split(" ").map((w, i) => <span key={i} className="word">{w} </span>)}</p>;
}

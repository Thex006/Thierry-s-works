"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { stops } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { STEPS, clamp01, rest, stage } from "@/lib/stage";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const spot = "absolute inset-x-6 bottom-9 sm:inset-x-14 sm:landscape:bottom-auto sm:landscape:top-1/2 xl:landscape:inset-x-20";

function Intro() {
  return (
    <>
      <h1 className="display">Fifty years of<br />square corners</h1>
      <p className="title-2 mt-6 max-w-[380px]">Bespoke picture frames, made in Earls Court. Bring your piece in for a free quote.</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a href="#try" className="btn button-lg">Try a frame</a>
        <a href="#visit" className="btn line button-lg">Visit the shop</a>
      </div>
    </>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="relative h-svh min-h-[580px] overflow-hidden">
        <picture>
          <source media="(min-width: 640px) and (orientation: landscape)" srcSet="/hero.webp" width={1800} height={1000} />
          <img src="/hero-tall.webp" alt="The Great Wave in an oak frame on a sunlit plaster wall" width={900} height={1500} fetchPriority="high" className="absolute inset-0 size-full object-cover object-top sm:landscape:object-right" />
        </picture>
        <div aria-hidden className="shade" />
        <div className={spot}><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
      </section>
      <section aria-label="How a frame is made" className="mx-auto grid max-w-[1400px] gap-x-8 gap-y-14 px-6 py-24 sm:px-14 md:grid-cols-3">
        {stops.slice(0, 3).map((s, i) => (
          <figure key={s.title}>
            <img src={`/step-${i + 1}.webp`} alt="" width={1000} height={750} loading="lazy" className="w-full" />
            <figcaption className="mt-5 max-w-[480px]"><h2 className="heading-5">{s.title}</h2><p className="body-3 mt-2 text-mute">{s.text}</p></figcaption>
          </figure>
        ))}
      </section>
    </>
  );
}

function Deep() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const { fallback } = useMode();
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]"));
    const move = (e: PointerEvent) => { stage.mx = (e.clientX / innerWidth) * 2 - 1; stage.my = 1 - (e.clientY / innerHeight) * 2; };
    addEventListener("pointermove", move, { passive: true });
    let raf = requestAnimationFrame(function tick() {
      const r = el.getBoundingClientRect();
      stage.p = clamp01(-r.top / Math.max(1, r.height - innerHeight));
      const t = rest(stage.p);
      for (const n of panels) {
        const i = Number(n.dataset.stop), d = t - i;
        const o = i === 0 ? clamp01(1 - (d - 0.08) / 0.25) : clamp01(1 - (Math.abs(d) - 0.2) / 0.2);
        n.style.opacity = String(o);
        n.style.translate = `0 ${(1 - o) * (d < 0 ? 40 : -40)}px`;
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(tick);
    });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <section id="top" ref={root} aria-label="A frame, taken apart and put back together" className="relative" style={{ height: `${(STEPS + 1) * 105}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`}>
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div aria-hidden className="shade" />
        <div data-stop={0} className={spot}><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className={`${spot} sm:max-w-[360px]`}>
            <div className="sm:landscape:-translate-y-1/2">
              <h2 className="heading-3">{s.title}</h2>
              <p className="title-2 mt-4">{s.text}</p>
              {i === stops.length - 1 && <a href="#try" className="btn button-md mt-6">Try a frame</a>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Stage() {
  const { mode } = useMode();
  if (mode === "3d") return <Deep />;
  if (mode === "2d") return <Flat />;
  return <section id="top" className="relative min-h-svh"><div className={spot}><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div></section>;
}

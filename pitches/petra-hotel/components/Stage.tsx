"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Phone } from "@phosphor-icons/react";
import { hotel, stops } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { STEPS, clamp01, rest, stage } from "@/lib/stage";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

function Intro() {
  return (
    <>
      <h1 className="display">Egy cseppnyi<br />Jordánia</h1>
      <p className="title-2 mt-6 max-w-[400px]">Tizenegy szoba jordán stílusban, néhány percre Nyíregyháza belvárosától.</p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <a href="#foglalas" className="btn button-lg">Szobát kérek</a>
        <a href={hotel.tel} className="plain button-md inline-flex items-center gap-2"><Phone size={20} weight="fill" />{hotel.phone}</a>
      </div>
    </>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="relative flex min-h-svh items-end overflow-hidden sm:landscape:items-center">
        <picture>
          <source media="(min-width: 640px) and (orientation: landscape)" srcSet="/scenes/ut.webp" width={2200} height={1000} />
          <img src="/scenes/ut-allo.webp" alt="Lámpásokkal kivilágított ösvény egy homokkő szurdokban" width={900} height={1400} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-top sm:landscape:object-[72%_50%]" />
        </picture>
        <div aria-hidden className="shade" />
        <div className="relative px-4 pb-10 pt-28 sm:px-10 sm:landscape:pb-24 xl:landscape:px-16"><Intro /></div>
      </section>
      <section aria-label="Amit a hotelről tudni kell" className="mx-auto grid max-w-[1400px] gap-x-12 gap-y-10 px-4 py-20 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
        {stops.map((s) => <div key={s.title}><h2 className="heading-5">{s.title}</h2><p className="body-3 mt-3 text-bone/80">{s.text}</p></div>)}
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
        const o = i === 0 ? clamp01(1 - (d - 0.08) / 0.25) : clamp01(1 - (Math.abs(d) - 0.22) / 0.2);
        n.style.opacity = String(o);
        n.style.scale = String(d < 0 ? 0.94 + o * 0.06 : 1.06 - o * 0.06);
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(tick);
    });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <section id="top" ref={root} aria-label="Séta a szurdokon át a hotelig" className="relative" style={{ height: `${(STEPS + 1) * 120}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`}>
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div aria-hidden className="shade" />
        <div data-stop={0} className="absolute inset-x-4 bottom-10 origin-bottom-left sm:inset-x-10 sm:landscape:bottom-auto sm:landscape:top-1/2 sm:landscape:origin-left xl:inset-x-16"><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className="absolute inset-x-4 bottom-12 origin-bottom-left sm:inset-x-10 sm:landscape:bottom-auto sm:landscape:right-auto sm:landscape:top-1/2 sm:landscape:w-[320px] sm:landscape:origin-left xl:landscape:left-16 xl:landscape:w-[380px]">
            <div className="sm:landscape:-translate-y-1/2">
              <h2 className="heading-3">{s.title}</h2>
              <p className="title-2 mt-4">{s.text}</p>
              {i === stops.length - 1 && <a href="#foglalas" className="btn button-md mt-6">Szobát kérek</a>}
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
  return <section id="top" className="flex min-h-svh items-end px-4 pb-10 sm:px-10 sm:landscape:items-center sm:landscape:pb-0 xl:px-16"><div><Intro /></div></section>;
}

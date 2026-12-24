"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { stops } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { STEPS, clamp01, rest, stage } from "@/lib/stage";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

function Intro() {
  return (
    <>
      <h1 className="display">Mindig van<br />ok tortázni</h1>
      <p className="title-2 mt-6 max-w-[400px]">Torták, szeletek és pogácsa a Szépvölgyi útról. Mondja meg, hányan lesznek, és mutatjuk, melyik torta mennyi.</p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <a href="#tortak" className="btn button-lg">Tortát választok</a>
        <a href="#uzlet" className="plain button-md">Nyitvatartás</a>
      </div>
    </>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="relative h-svh min-h-[580px] overflow-hidden">
        <picture>
          <source media="(min-width: 640px) and (orientation: landscape)" srcSet="/torta.webp" width={1800} height={1000} />
          <img src="/torta-allo.webp" alt="Csokoládés, karamellás torta aranyszélű tányéron, vászonterítőn" width={900} height={1500} fetchPriority="high" className="absolute inset-0 size-full object-cover object-top sm:landscape:object-right" />
        </picture>
        <div aria-hidden className="shade" />
        <div className="absolute inset-x-4 bottom-8 sm:inset-x-10 sm:landscape:bottom-auto sm:landscape:top-1/2 xl:landscape:inset-x-16"><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
      </section>
      <section aria-label="A Nosztalgia torta" className="mx-auto grid max-w-[1400px] gap-x-6 gap-y-14 px-4 py-24 sm:px-10 md:grid-cols-3">
        {stops.slice(0, 3).map((s, i) => (
          <figure key={s.title}>
            <img src={`/reteg-${i + 1}.webp`} alt="" width={1000} height={750} loading="lazy" className="w-full rounded-3xl" />
            <figcaption className="mt-5"><h2 className="heading-5">{s.title}</h2><p className="body-3 mt-2">{s.text}</p></figcaption>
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
    <section id="top" ref={root} aria-label="A Nosztalgia torta közelről" className="relative" style={{ height: `${(STEPS + 1) * 105}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`}>
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div aria-hidden className="shade" />
        <div data-stop={0} className="absolute inset-x-4 bottom-8 sm:inset-x-10 sm:landscape:bottom-auto sm:landscape:top-1/2 xl:landscape:inset-x-16"><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className="absolute inset-x-4 bottom-10 sm:left-10 sm:right-auto sm:w-[320px] sm:landscape:bottom-auto sm:landscape:top-1/2 xl:left-16 xl:w-[380px]">
            <div className="sm:landscape:-translate-y-1/2">
              <h2 className="heading-3">{s.title}</h2>
              <p className="title-2 mt-4">{s.text}</p>
              {i === stops.length - 1 && <a href="#tortak" className="btn button-md mt-6">Megnézem a többit is</a>}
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
  return <section id="top" className="flex min-h-svh items-center px-4 sm:px-10 xl:px-16"><div><Intro /></div></section>;
}

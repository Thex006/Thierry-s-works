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
      <h1 className="display max-w-[620px]">Lie back.<br />Pedal on.</h1>
      <p className="title-2 mt-6 max-w-[400px]">Banana bikes, trikes, tandems and buckets for the little ones. Hire by the hour in Dulwich Park and Battersea Park.</p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <a href="#plan" className="btn button-lg">Plan your ride</a>
        <a href="#parks" className="plain button-md">Find us in the park</a>
      </div>
    </>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="relative flex min-h-svh flex-col overflow-hidden">
        <img src="/park/avenue.webp" alt="Yellow Banana bikes rolling along a tree lined park road" width={1200} height={801} className="h-[52svh] w-full object-cover object-[50%_80%] sm:absolute sm:inset-y-0 sm:right-0 sm:h-full sm:w-[56%]" />
        <div className="relative flex flex-1 items-center px-4 py-12 sm:w-1/2 sm:px-10 sm:pt-28 xl:px-16"><div><Intro /></div></div>
      </section>
      <section aria-label="How a Banana bike works" className="bg-deep">
        <div className="mx-auto grid max-w-[1400px] gap-x-12 gap-y-10 px-4 py-20 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          {stops.map((s) => <div key={s.title}><h2 className="heading-5">{s.title}</h2><p className="body-3 mt-3 text-mint">{s.text}</p></div>)}
        </div>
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
        const i = Number(n.dataset.stop);
        const d = t - i;
        const o = i === 0 ? clamp01(1 - (d - 0.08) / 0.25) : clamp01(1 - (Math.abs(d) - 0.2) / 0.2);
        n.style.opacity = String(o);
        n.style.translate = `${(1 - o) * (d < 0 ? 48 : -48)}px 0`;
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(tick);
    });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <section id="top" ref={root} aria-label="A ride on a Banana bike" className="relative" style={{ height: `${(STEPS + 1) * 105}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-deep">
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`}>
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div aria-hidden className="shade" />
        <div data-stop={0} className="absolute inset-x-4 bottom-8 sm:inset-x-10 sm:landscape:bottom-auto sm:landscape:top-1/2 xl:landscape:inset-x-16"><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className="absolute inset-x-4 bottom-10 sm:inset-x-10 sm:max-w-[520px] sm:landscape:bottom-auto sm:landscape:right-auto sm:landscape:top-1/2 sm:landscape:w-[320px] xl:landscape:left-16 xl:landscape:w-[400px]">
            <div className="sm:landscape:-translate-y-1/2">
              <h2 className="heading-3">{s.title}</h2>
              <p className="title-2 mt-4">{s.text}</p>
              {i === stops.length - 1 && <a href="#plan" className="btn button-md mt-6">Which one fits you</a>}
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

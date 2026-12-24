"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Phone } from "@phosphor-icons/react";
import { biz, stops } from "@/lib/content";
import { clamp01 } from "@/lib/lock";
import { useMode } from "@/lib/mode";
import { STEPS, rest, stage } from "@/lib/stage";
import LockPhoto from "./LockPhoto";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

function Intro() {
  return (
    <>
      <h1 className="display">The shop is closing.<br />The locksmith is not.</h1>
      <p className="title-2 mt-6 max-w-[460px] sm:max-w-[330px] lg:max-w-[380px] xl:max-w-[460px]">Blackheath Locksmiths is going mobile. Locks, doors, gates and safes, from the same company since 1999.</p>
      <a href={biz.tel} className="btn button-lg mt-8"><Phone size={22} weight="fill" />Call {biz.phone}</a>
    </>
  );
}

function Flat() {
  return (
    <>
      <LockPhoto><Intro /></LockPhoto>
      <section aria-label="How a lock works" className="mx-auto grid max-w-[1400px] gap-x-12 gap-y-10 px-4 py-24 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
        {stops.map((s) => <div key={s.tag}><p className="tag body-4">{s.tag}</p><h2 className="heading-5 mt-4">{s.title}</h2><p className="body-3 mt-3">{s.text}</p></div>)}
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
        n.style.translate = `0 ${(1 - o) * (d < 0 ? 32 : -32)}px`;
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(tick);
    });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <section id="top" ref={root} aria-label="Inside a working lock" className="relative" style={{ height: `${(STEPS + 1) * 110}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-bench text-white">
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`}>
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div aria-hidden className="shade" />
        <div data-stop={0} className="absolute inset-x-4 bottom-8 sm:inset-x-10 sm:landscape:bottom-auto sm:landscape:top-1/2 xl:landscape:inset-x-16"><div className="sm:landscape:-translate-y-1/2"><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.tag} data-stop={i + 1} style={{ opacity: 0 }} className="absolute inset-x-4 bottom-8 sm:inset-x-10 sm:max-w-[520px] sm:landscape:bottom-auto sm:landscape:right-auto sm:landscape:top-1/2 sm:landscape:w-[290px] lg:landscape:w-[330px] xl:landscape:left-16 xl:landscape:w-[360px]">
            <div className="sm:landscape:-translate-y-1/2">
              <p className="tag body-4">{s.tag}</p>
              <h2 className="heading-3 mt-6 text-white">{s.title}</h2>
              <p className="title-2 mt-4">{s.text}</p>
              {i === stops.length - 1 && <a href={biz.tel} className="btn button-md mt-6"><Phone size={20} weight="fill" />{biz.phone}</a>}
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
  return <section id="top" className="flex min-h-svh items-center bg-bench px-4 text-white sm:px-10 xl:px-16"><div><Intro /></div></section>;
}

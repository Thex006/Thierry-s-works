"use client";

import { ArrowsHorizontal } from "@phosphor-icons/react/dist/ssr";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { shop, stops } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { STEPS, clamp01, rest, stage, turn } from "@/lib/stage";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const spot = "absolute inset-x-4 bottom-4 sm:max-lg:portrait:inset-x-10 sm:max-lg:portrait:bottom-10 sm:landscape:right-auto sm:landscape:left-10 sm:landscape:bottom-auto sm:landscape:top-[calc(50%+32px)] sm:landscape:w-[400px] lg:landscape:w-[460px] xl:landscape:left-16";
const mid = "sm:landscape:-translate-y-1/2";

function Intro() {
  return (
    <div className="label">
      <h1 className="display">Turn it over</h1>
      <p className="title-2 mt-4">The best part of a piece is often the side nobody sees. Raphael and Joshua Sinai find unusual decorative arts from the 19th and 20th centuries, and work out who made them.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="#yours" className="btn button-lg">Show us a piece</a>
        <a href={shop.phone[1]} className="btn line button-lg">{shop.phone[0]}</a>
      </div>
    </div>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="relative h-svh min-h-[360px] overflow-hidden">
        <picture>
          <source media="(min-width: 640px) and (orientation: landscape)" srcSet="/pics/hero.webp" width={2000} height={1000} />
          <img src="/pics/hero-tall.webp" alt="Four antiques on a marble shelf in front of a William Morris hanging" width={900} height={1500} fetchPriority="high" className="absolute inset-0 size-full object-cover sm:landscape:object-[90%_50%]" />
        </picture>
        <div className={spot}><div className={mid}><Intro /></div></div>
      </section>
      <section aria-label="Where to look for a name" className="grid md:grid-cols-2">
        {stops.map((s, i) => (
          <figure key={s.title}>
            <img src={`/pics/${i + 1}.webp`} alt="" width={1000} height={680} loading="lazy" className="aspect-[25/17] w-full object-cover" />
            <figcaption className="p-6 pb-14 sm:p-10 sm:pb-16"><h2 className="heading-3">{s.title}</h2><p className="title-2 mt-3 max-w-[480px]">{s.text}</p></figcaption>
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
  const [hint, setHint] = useState(true);
  const { fallback } = useMode();
  const onReady = useCallback(() => setReady(true), []);
  const at = useRef(0), drag = useRef<number | null>(null);
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]")), tip = el.querySelector<HTMLElement>(".hint")!;
    const move = (e: PointerEvent) => { stage.mx = (e.clientX / innerWidth) * 2 - 1; stage.my = 1 - (e.clientY / innerHeight) * 2; };
    addEventListener("pointermove", move, { passive: true });
    let raf = requestAnimationFrame(function tick() {
      const r = el.getBoundingClientRect();
      stage.p = clamp01(-r.top / Math.max(1, r.height - innerHeight));
      const t = rest(stage.p);
      at.current = Math.round(t) - 1;
      tip.style.opacity = String(clamp01((t - 0.75) / 0.2));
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
  const spin = (d: number) => { if (at.current >= 0) { turn[at.current] += d; setHint(false); } };
  return (
    <section id="top" ref={root} aria-label="Four antiques on a marble shelf" className="relative" style={{ height: `${(STEPS + 1) * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden bg-deep">
        <div
          className={`grab absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`} tabIndex={0} role="img" aria-label="An antique on a marble shelf. Drag or use the left and right arrow keys to turn it."
          onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (drag.current !== null) { spin((e.clientX - drag.current) * 0.011); drag.current = e.clientX; } }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
          onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") spin(e.key === "ArrowLeft" ? -0.35 : 0.35); }}
        >
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div className="hint button-md" style={{ opacity: 0 }} hidden={!hint}><ArrowsHorizontal size={22} weight="bold" aria-hidden /> Drag to turn it</div>
        <div data-stop={0} className={spot}><div className={mid}><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className={`${spot} sm:landscape:!w-[360px] lg:landscape:!w-[400px]`}>
            <div className={mid}>
              <div className="label">
                <h2 className="heading-2">{s.title}</h2>
                <p className="title-2 mt-4">{s.text}</p>
                {i === stops.length - 1 && <a href="#yours" className="btn button-lg mt-6">Show us a piece</a>}
              </div>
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
  return <section id="top" className="relative min-h-svh bg-deep"><div className={spot}><div className={mid}><Intro /></div></div></section>;
}

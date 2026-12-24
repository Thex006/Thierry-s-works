"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { shop, stops } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { STEPS, clamp01, rest, stage } from "@/lib/stage";
import { OpenNow } from "./OpenNow";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const spot = "absolute inset-x-4 bottom-6 sm:max-lg:portrait:inset-x-10 sm:max-lg:portrait:bottom-12 sm:landscape:right-auto sm:landscape:left-10 sm:landscape:bottom-auto sm:landscape:top-[calc(50%+32px)] sm:landscape:w-[42vw] lg:landscape:max-w-[560px] xl:landscape:left-16";
const mid = "sm:landscape:-translate-y-1/2";

function Intro() {
  return (
    <>
      <OpenNow />
      <h1 className="display mt-3">What&apos;s for dinner, Wapping?</h1>
      <p className="title-2 mt-4 max-w-[460px]">Family butchers and greengrocers for over 50 years. Tell us who&apos;s coming and we&apos;ll tell you what to buy.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="#roast" className="btn button-lg">Plan a roast</a>
        <a href={shop.phone[1]} className="btn line button-lg">{shop.phone[0]}</a>
      </div>
    </>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="relative h-svh min-h-[360px] overflow-hidden">
        <picture>
          <source media="(min-width: 640px) and (orientation: landscape)" srcSet="/pics/hero.webp" width={2000} height={1000} />
          <img src="/pics/hero-tall.webp" alt="Steaks and rosemary on a marble and wood board, on pink butcher's paper" width={900} height={1500} fetchPriority="high" className="absolute inset-0 size-full object-cover sm:landscape:object-[90%_50%]" />
        </picture>
        <div className={spot}><div className={mid}><Intro /></div></div>
      </section>
      <section aria-label="What Husseys sell" className="grid md:grid-cols-3">
        {stops.map((s, i) => (
          <figure key={s.title}>
            <img src={`/pics/${i + 1}.webp`} alt="" width={900} height={760} loading="lazy" className="aspect-[45/38] w-full object-cover" />
            <figcaption className="p-6 pb-14 sm:p-8 sm:pb-16"><h2 className="heading-3">{s.title}</h2><p className="title-2 mt-3">{s.text}</p></figcaption>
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
        const o = i === 0 ? clamp01(1 - (d - 0.05) / 0.22) : clamp01(1 - (Math.abs(d) - 0.18) / 0.2);
        n.style.opacity = String(o);
        n.style.translate = `0 ${-d * innerHeight * 0.6}px`;
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(tick);
    });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return (
    <section id="top" ref={root} aria-label="A long sheet of butcher's paper with meat and vegetables on it" className="relative" style={{ height: `${(STEPS + 1) * 105}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden><Scene active={active} onReady={onReady} onSlow={fallback} /></div>
        <div data-stop={0} className={spot}><div className={mid}><Intro /></div></div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className={spot}>
            <div className={mid}>
              <h2 className="heading-1">{s.title}</h2>
              <p className="title-1 mt-5 max-w-[440px]">{s.text}</p>
              {i === stops.length - 1 && <a href="#roast" className="btn button-lg mt-6">Plan a roast</a>}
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
  return <section id="top" className="relative min-h-svh"><div className={spot}><div className={mid}><Intro /></div></div></section>;
}

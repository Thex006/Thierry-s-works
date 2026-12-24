"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Phone } from "@phosphor-icons/react";
import { FRAMES, shop, stops, type FrameId } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { STEPS, clamp01, rest, stage } from "@/lib/stage";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

function Intro() {
  return (
    <>
      <h1 className="display max-w-[680px]">Old frames for<br />pictures you love</h1>
      <p className="title-2 mt-6 max-w-[480px]">Antique and period frames, sold by the same family since 1960. Bring your picture in and find the one that fits.</p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <a href="#try" className="btn button-md">Try a frame on your picture</a>
        <a href={shop.tel} className="link button-md inline-flex items-center gap-2"><Phone size={18} weight="bold" />{shop.phone}</a>
      </div>
    </>
  );
}

const WALL: [FrameId, string][] = [
  ["swept", "right-[5%] top-[12%] w-[43%] sm:right-[21%] sm:w-[19%]"],
  ["mirror", "hidden sm:block right-[2%] top-[10%] w-[17%]"],
  ["wreath", "left-[8%] top-[36%] w-[34%] sm:right-[3%] sm:top-[33%] sm:w-[15%]"],
  ["rococo", "hidden sm:block right-[20%] top-[60%] w-[19%]"],
  ["moorish", "left-[7%] top-[11%] w-[34%] sm:left-auto sm:right-[4%] sm:top-[62%] sm:w-[13%]"],
];

function Flat() {
  return (
    <>
      <section id="top" className="relative flex min-h-svh items-end overflow-hidden px-4 pb-12 pt-24 sm:items-center sm:px-10 sm:pb-24 lg:px-16">
        <div aria-hidden>
          {WALL.map(([id, c]) => (
            <img key={id} src={`/frames/${id}.webp`} alt="" width={FRAMES[id].w} height={FRAMES[id].h} className={`hang ${c}`} />
          ))}
        </div>
        <div className="relative"><Intro /></div>
      </section>
      <section aria-label="About the stock" className="grid gap-px bg-ink sm:grid-cols-2 lg:grid-cols-4">
        {stops.map((s) => (
          <div key={s.title} className="bg-plaque p-6 lg:p-8">
            <h2 className="heading-6">{s.title}</h2>
            <p className="body-3 mt-3">{s.text}</p>
          </div>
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
    const move = (e: PointerEvent) => {
      stage.mx = (e.clientX / innerWidth) * 2 - 1;
      stage.my = 1 - (e.clientY / innerHeight) * 2;
    };
    addEventListener("pointermove", move, { passive: true });
    let raf = requestAnimationFrame(function tick() {
      const r = el.getBoundingClientRect();
      stage.p = clamp01(-r.top / Math.max(1, r.height - innerHeight));
      const t = rest(stage.p);
      for (const n of panels) {
        const i = Number(n.dataset.stop);
        const d = t - i;
        const o = i === 0 ? clamp01(1 - (d - 0.06) / 0.2) : clamp01(1 - (Math.abs(d) - 0.16) / 0.18);
        n.style.opacity = String(o);
        n.style.translate = `0 ${(1 - o) * (d < 0 ? 32 : -32)}px`;
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      raf = requestAnimationFrame(tick);
    });
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);

  return (
    <section id="top" ref={root} aria-label="A walk through the frames" className="relative" style={{ height: `${(STEPS + 1) * 105}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`}>
          <Scene active={active} onReady={onReady} onSlow={fallback} />
        </div>
        <div data-stop={0} className="absolute inset-x-4 bottom-10 sm:inset-x-10 sm:bottom-auto sm:top-1/2 lg:inset-x-16">
          <div className="sm:-translate-y-1/2"><Intro /></div>
        </div>
        {stops.map((s, i) => (
          <div key={s.title} data-stop={i + 1} style={{ opacity: 0 }} className="plaque absolute inset-x-4 bottom-6 p-6 sm:inset-x-auto sm:bottom-12 sm:left-10 sm:w-[340px] lg:left-16">
            <h2 className="heading-4">{s.title}</h2>
            <p className="body-3 mt-3">{s.text}</p>
          </div>
        ))}
        <p data-stop={0} aria-hidden className="caption-2 absolute bottom-10 left-10 hidden lg:left-16 items-center gap-2 sm:flex">Scroll to walk through <ArrowDown size={16} weight="bold" /></p>
      </div>
    </section>
  );
}

export default function Stage() {
  const { mode } = useMode();
  if (mode === "3d") return <Deep />;
  if (mode === "2d") return <Flat />;
  return <section id="top" className="flex min-h-svh items-center px-4 sm:px-10 lg:px-16"><div><Intro /></div></section>;
}

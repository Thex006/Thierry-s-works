"use client";

import { useEffect, useRef, useState } from "react";
import { stops } from "@/lib/content";
import { Film, clamp, watchPace } from "@/lib/film";
import { useMode } from "@/lib/mode";
import Wipe from "./Wipe";

function Intro() {
  return (
    <>
      <h1 className="display">{stops[0].title}</h1>
      <p className="title-2 mt-5 max-w-[400px] text-mute">{stops[0].text}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href="#finishes" className="btn button-lg">Choose finishes</a>
        <a href="#visit" className="btn line button-lg">Visit us</a>
      </div>
    </>
  );
}

function Flat() {
  return (
    <>
      <section id="top" className="sheet">
        <div className="sheet-text"><Intro /></div>
        <div className="sheet-pic"><Wipe /></div>
      </section>
      {stops.slice(1).map((s, i) => (
        <section key={s.title} className={`sheet ${i ? "" : "flip"}`}>
          <div className="sheet-text"><h2 className="heading-2">{s.title}</h2><p className="title-2 mt-5 max-w-[400px] text-mute">{s.text}</p></div>
          <div className="sheet-pic"><img src={`/flat/stop-${i + 1}.webp`} alt="" width={1680} height={1120} loading="lazy" className="absolute inset-0 size-full object-cover" /></div>
        </section>
      ))}
    </>
  );
}

const LAST = stops.length - 1;
/** Rests at every stop, and moves in between. */
const ease = (t: number) => { const i = Math.min(LAST - 1, Math.floor(t)), f = clamp((t - i - 0.14) / 0.72); return i + f; };
/** The part of the picture to keep in view when a tall screen crops it. */
const focus = [0.55, 0.46, 0.42];

function Deep() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hide = useRef(0);
  const [tab, setTab] = useState(0);
  const { fallback } = useMode();

  useEffect(() => {
    const el = root.current!, c = canvas.current!;
    const wipe = el.querySelector<HTMLElement>(".wipe")!;
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]"));
    let dirty = true;
    const film = new Film(() => { dirty = true; });
    const size = () => {
      const w = Math.min(1360, Math.round(c.clientWidth * Math.min(devicePixelRatio, 1.5)));
      c.width = w; c.height = Math.round((w * c.clientHeight) / Math.max(1, c.clientWidth)); dirty = true;
    };
    // Measured when the size changes, never while scrolling.
    let top = 0, tall = 1;
    const look = () => { top = el.getBoundingClientRect().top + scrollY; tall = el.offsetHeight; size(); };
    const ro = new ResizeObserver(look);
    ro.observe(c); ro.observe(el); look();
    const pace = watchPace(fallback);
    let was = -1, at = -1, before = 0;
    let raf = requestAnimationFrame(function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - before) / 1000); before = now;
      const y = scrollY - top;
      if (y > tall + 100) return;
      pace(now);
      const goal = clamp(y / Math.max(1, tall - innerHeight)) * (LAST + 0.25);
      // The camera glides to where the page is, so uneven scroll steps never show as jumps.
      at = at < 0 || Math.abs(goal - at) < 1e-3 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 22));
      const raw = at;
      const t = ease(Math.min(LAST, raw));
      if (Math.abs(raw - was) < 1e-4 && !dirty) return;
      was = raw;
      hide.current = clamp(raw / 0.16);
      const i = Math.min(LAST - 1, Math.floor(t));
      const drawn = film.draw(c, t / LAST, focus[i] + (focus[i + 1] - focus[i]) * (t - i));
      dirty = !drawn;
      wipe.style.visibility = t > 0.004 && drawn ? "hidden" : "visible";
      for (const n of panels) {
        const d = t - Number(n.dataset.stop), o = clamp(1 - (Math.abs(d) - 0.32) / 0.16);
        n.style.opacity = String(o);
        n.style.translate = `0 ${(1 - o) * (d < 0 ? 28 : -28)}px`;
        n.style.visibility = o < 0.02 ? "hidden" : "visible";
      }
      setTab(Math.round(t));
    });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); film.close(); };
  }, [fallback]);

  const go = (i: number) => {
    const el = root.current!;
    scrollTo({ top: el.offsetTop + ((el.offsetHeight - innerHeight) * i) / (LAST + 0.25), behavior: "smooth" });
  };

  return (
    <section id="top" ref={root} aria-label="From drawing to finished kitchen" className="relative" style={{ height: "560svh" }}>
      <div className="sheet sticky top-0">
        <div className="sheet-text">
          <div className="grid items-center [&>*]:[grid-area:1/1]">
            {stops.map((s, i) => (
              <div key={s.title} data-stop={i} style={i ? { opacity: 0, visibility: "hidden" } : undefined}>
                {i ? <><h2 className="heading-2">{s.title}</h2><p className="title-2 mt-5 max-w-[400px] text-mute">{s.text}</p></> : <Intro />}
                {i === LAST && <a href="#finishes" className="btn button-lg mt-7">Choose finishes</a>}
              </div>
            ))}
          </div>
          <div className="tabs" role="group" aria-label="Go to a stage">
            {stops.map((s, i) => <button key={s.tab} type="button" className="body-6" aria-current={tab === i ? "step" : undefined} onClick={() => go(i)}>{s.tab}</button>)}
          </div>
        </div>
        <div className="sheet-pic">
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
          <Wipe hide={hide} />
        </div>
      </div>
    </section>
  );
}

export default function Stage() {
  const { mode } = useMode();
  if (mode === "3d") return <Deep />;
  if (mode === "2d") return <Flat />;
  return <section id="top" className="sheet"><div className="sheet-text"><Intro /></div><div className="sheet-pic" /></section>;
}

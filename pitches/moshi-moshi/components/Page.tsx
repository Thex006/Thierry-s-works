"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { money, plates, sections, shop, total } from "@/lib/content";
import { ModeSwitch, useMode } from "@/lib/mode";
import { STEPS, clamp01, stage, step } from "@/lib/stage";
import { useTray, wish } from "@/lib/tray";
import { SmoothScroll, slideTo } from "./Motion";
import Seat from "./Seat";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const go = (i: number) => document.querySelector<HTMLAnchorElement>(`.dock a[href="#${sections[Math.max(0, Math.min(STEPS, i))].id}"]`)?.click();

function Prices() {
  return (
    <ul className="prices">
      {plates.map((p, i) => (
        <li key={p.key}>
          <button type="button" className="price" onClick={() => wish(i)}>
            <i><img src={`/pics/${p.key}.webp`} alt="" width={480} height={296} /></i>
            <span><span className="body-2 block">{p.name}</span><span className="heading-4 block">{money(p.price)}</span></span>
            <span className="sr-only">Take one off the belt</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const cloths = [
  <div key="0" className="half">
    <h1 className="display">Dinner is coming round.</h1>
    <p className="title-2 lead">London&apos;s first conveyor belt sushi, above platform 1 at Liverpool Street since 1994. Tap a plate to take it.</p>
    <div className="flex flex-wrap gap-3"><a href="#seat" className="btn button-lg">Book a seat</a><a href={shop.phone[1]} className="btn line button-lg">{shop.phone[0]}</a></div>
  </div>,
  <div key="1">
    <h2 className="heading-1">Every colour is a price</h2>
    <p className="title-2 lead prices-lead">Tap one here and it comes off the belt. Your bill adds up at the bottom.</p>
    <Prices />
  </div>,
  <div key="2" className="grid gap-x-16 gap-y-6 sm:landscape:grid-cols-[1.15fr_1fr]">
    <div>
      <h2 className="heading-1">Yesterday it was in Cornwall</h2>
      <p className="title-2 lead mb-0!">Small Cornish boats, using lines and static nets. The fish reaches Moshi Moshi the day after it lands.</p>
    </div>
    <div className="sm:landscape:text-right">
      <p className="year">1998</p>
      <p className="title-2 max-w-[400px] sm:landscape:ml-auto">The year they took bluefin tuna off the menu. It never came back.</p>
    </div>
  </div>,
  <div key="3">
    <h2 className="heading-1 mb-5">Save a seat</h2>
    <Seat />
  </div>,
  <div key="4" className="find grid gap-x-16 gap-y-5 sm:landscape:grid-cols-[1.15fr_1fr]">
    <div>
      <h2 className="heading-1">Above platform&nbsp;1, behind M&amp;S</h2>
      <address className="title-2 lead not-italic mb-0!"><a className="plain" href={shop.map}>{shop.address}</a><br /><a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a></address>
    </div>
    <div>
      <dl className="hours title-2"><div><dt>Monday</dt><dd>11.30am to 3pm</dd></div><div><dt>Tuesday to Friday</dt><dd>11.30am to 10pm</dd></div><div><dt>Saturday and Sunday</dt><dd>Private hire</dd></div></dl>
      <p className="body-6 mt-3">Unofficial demo by Kitebright Studio, a Punctum company. Moshi Moshi did not commission it. The food is stock photos. <a className="plain" href="/about-this-demo/">About this demo and your data</a></p>
    </div>
  </div>,
];

function Dock({ now }: { now: number }) {
  const tray = useTray();
  return (
    <div className="dock">
      <a href="#belt" className="logo">Moshi Moshi</a>
      <nav aria-label="Main" className="flex grow justify-center max-sm:justify-between lg:gap-2">
        {sections.map((s, i) => <a key={s.id} href={`#${s.id}`} className="stop body-3" aria-current={now === i ? "true" : undefined}><i className={`disc ${plates[[3, 0, 1, 2, 4][i]].key}`} />{s.label}</a>)}
      </nav>
      <a href="#seat" className="bill body-2" aria-label={`Your plates: ${tray.length}, ${money(total(tray))}`}><span key={tray.length} className="pop">{tray.length}</span>{money(total(tray))}</a>
      <ModeSwitch />
    </div>
  );
}

export default function Page() {
  const root = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0), [ready, setReady] = useState(false), [seen, setSeen] = useState(true);
  const { mode, fallback } = useMode();
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const el = root.current!, row = track.current!, items = Array.from(row.children) as HTMLElement[];
    const drift = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now(), touch: [number, number] | null = null, was = 0, still = 0;
    const move = (e: PointerEvent) => { stage.mx = (e.clientX / innerWidth) * 2 - 1; stage.my = 1 - (e.clientY / innerHeight) * 2; };
    const near = () => Math.round(stage.p * STEPS);
    const key = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("select,input")) return; if (e.key === "ArrowRight") go(near() + 1); if (e.key === "ArrowLeft") go(near() - 1); };
    const down = (e: TouchEvent) => { touch = [e.touches[0].clientX, e.touches[0].clientY]; };
    const up = (e: TouchEvent) => { if (!touch) return; const x = e.changedTouches[0].clientX - touch[0], y = e.changedTouches[0].clientY - touch[1]; touch = null; if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) go(near() + (x < 0 ? 1 : -1)); };
    const cancel = () => { touch = null; };
    const shown = () => setSeen(!document.hidden);
    addEventListener("pointermove", move, { passive: true }); addEventListener("keydown", key); document.addEventListener("visibilitychange", shown);
    el.addEventListener("touchstart", down, { passive: true }); el.addEventListener("touchend", up, { passive: true }); el.addEventListener("touchcancel", cancel);
    let raf = requestAnimationFrame(function tick(t) {
      const r = el.getBoundingClientRect(), length = Math.max(1, r.height - innerHeight), here = clamp01(-r.top / length) * STEPS;
      // Shortly after the scrolling stops, settle on the nearest section so nothing is left cut in two.
      still = Math.abs(here - was) > 0.0005 || touch ? 0 : still + Math.min(0.1, (t - last) / 1000); was = here;
      if (still > 0.35 && Math.abs(here - Math.round(here)) > 0.02) { still = -1; slideTo(scrollY + r.top + (Math.round(here) / STEPS) * length); }
      step(here / STEPS, (t - last) / 1000, drift); last = t;
      const at = stage.p * STEPS;
      row.style.transform = `translate3d(${-at * 100}%,0,0)`;
      items.forEach((n, i) => { n.style.visibility = Math.abs(at - i) < 0.98 ? "visible" : "hidden"; });
      setNow(Math.round(at));
      raf = requestAnimationFrame(tick);
    });
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("keydown", key); document.removeEventListener("visibilitychange", shown); el.removeEventListener("touchstart", down); el.removeEventListener("touchend", up); el.removeEventListener("touchcancel", cancel); };
  }, []);
  return (
    <>
      <SmoothScroll />
      <main id="main" tabIndex={-1}><div id="top" ref={root} className="relative" style={{ height: `${STEPS * 105 + 100}svh` }}>
        {sections.map((s, i) => <span key={s.id} id={s.id} className="absolute" style={{ top: `${i * 105}svh` }} />)}
        <div className="sticky top-0 h-svh overflow-hidden">
          {mode === "3d" && <div className={`absolute inset-0 transition-opacity duration-1000 ease-settle ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden><Scene active={seen} onReady={onReady} onSlow={fallback} /></div>}
          {mode === "2d" && <Flat />}
          <p className="notice caption-4">Unofficial demo by Kitebright Studio</p>
          <div ref={track} className="track">{cloths.map((c, i) => <section key={sections[i].id} className="cloth" aria-label={sections[i].label}>{c}</section>)}</div>
        </div>
      </div></main>
      <Dock now={now} />
    </>
  );
}

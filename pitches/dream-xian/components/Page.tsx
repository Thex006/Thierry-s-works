"use client";

import { CaretLeft, CaretRight, Plus } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { count, dishes, money, shop, total } from "@/lib/content";
import { ModeSwitch, useMode } from "@/lib/mode";
import { add, useOrder } from "@/lib/order";
import { STEP, by, drop, go, spin, turn, useFront } from "@/lib/turn";
import { RING, project, view } from "@/lib/view";
import Sheet, { Seal } from "./Sheet";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const links = [["#menu", "Menu and booking"], ["#chef", "The chef"], ["#find", "Find us"]] as const;

function Header() {
  const order = useOrder();
  return (
    <header className="bar">
      <a href="#main" className="logo"><Seal /><span className="heading-3">Dream Xi&apos;an</span></a>
      <nav aria-label="Main">{links.map(([to, name]) => <a key={to} href={to} className="body-3">{name}</a>)}</nav>
      <div className="bar-end"><ModeSwitch /><a href="#menu" className="btn button-md">{count(order) ? `Book, ${money(total(order))}` : "Book a table"}</a></div>
    </header>
  );
}

/** The name of the plate at the front, between the two buttons that turn the table. */
function Front() {
  const i = useFront(), order = useOrder(), d = dishes[i], n = order[d.key] ?? 0;
  return (
    <div className="front">
      <button type="button" className="nudge" onClick={() => by(-1)} aria-label="Turn the table back"><CaretLeft weight="bold" /></button>
      <div className="label" aria-live="polite">
        <span className="body-3">{d.price ? d.short : "Shaanxi noodles"}</span>
        {d.price ? <><strong className="body-3">{money(d.price)}</strong><button type="button" className="btn button-sm" onClick={() => add(d.key, 1)}><Plus weight="bold" />{n ? `${n} added` : "Add"}</button></> : <a className="btn button-sm" href="#chef">Meet the chef</a>}
      </div>
      <button type="button" className="nudge" onClick={() => by(1)} aria-label="Turn the table on"><CaretRight weight="bold" /></button>
    </div>
  );
}

export default function Page() {
  const table = useRef<HTMLDivElement>(null), [ready, setReady] = useState(false), [seen, setSeen] = useState(true);
  const { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = table.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = () => { const r = el.getBoundingClientRect(); return { r, v: view(r.width, r.height) }; };
    let hand: { id: number; x: number; y: number; at: number; far: number; t: number; side: boolean | null } | null = null, inside = true, last = performance.now();
    const px = () => box().v.plate * 2 * RING * Math.sin(STEP / 2);
    const down = (e: PointerEvent) => {
      if (e.button || hand || (e.target as HTMLElement).closest("button,a")) return;
      hand = { id: e.pointerId, x: e.clientX, y: e.clientY, at: turn.at, far: 0, t: performance.now(), side: null }; turn.speed = 0; el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      const x = e.clientX - hand.x, y = e.clientY - hand.y; hand.far = Math.max(hand.far, Math.hypot(x, y));
      if (hand.far < 6) return;
      hand.side ??= Math.abs(x) >= Math.abs(y); if (!hand.side) return; turn.held = true; el.dataset.held = "";
      const now = performance.now(), to = hand.at - x / px(), dt = Math.max(1, now - hand.t) / 1000;
      turn.speed += ((to - turn.at) / dt - turn.speed) * Math.min(1, dt * 18); turn.at = to; hand.t = now;
    };
    const up = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      const h = hand; hand = null; delete el.dataset.held;
      if (turn.held) { if (performance.now() - h.t > 90) turn.speed = 0; return drop(); }
      if (e.type === "pointercancel" || h.far > 5) return;
      // A press without a drag brings the plate under the finger to the front.
      const { r, v } = box(); let best = -1, near = 0.56;
      dishes.forEach((_, i) => { const a = (i - turn.at) * STEP, p = project(v, RING * Math.sin(a), 0, RING * Math.cos(a)), far = Math.hypot(e.clientX - r.left - p.x, (e.clientY - r.top - p.y) / 0.79) / (v.plate * p.k); if (p.k > 0.5 && far < near) { near = far; best = i; } });
      if (best >= 0) go(best);
    };
    const lean = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; turn.mx = (e.clientX / innerWidth) * 2 - 1; turn.my = 1 - (e.clientY / innerHeight) * 2; };
    const shown = () => setSeen(inside && !document.hidden);
    // The table only turns while someone can see it.
    const watch = new IntersectionObserver(([e]) => { inside = e.isIntersecting; shown(); }); watch.observe(el);
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    addEventListener("pointermove", lean, { passive: true }); document.addEventListener("visibilitychange", shown);
    let raf = requestAnimationFrame(function tick(t) { if (inside) spin((t - last) / 1000, calm); last = t; raf = requestAnimationFrame(tick); });
    return () => { cancelAnimationFrame(raf); watch.disconnect(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); removeEventListener("pointermove", lean); document.removeEventListener("visibilitychange", shown); };
  }, []);

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <section ref={table} className="hero" aria-label="Welcome">
          {mode === "3d" && <div className={`absolute inset-0 transition-opacity duration-700 ease-settle ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden><Scene active={seen} onReady={onReady} onSlow={fallback} /></div>}
          {mode === "2d" && <Flat />}
          <div className="words">
            <h1 className="display">Noodles pulled by hand, by the Tower of London</h1>
            <p className="flex flex-wrap justify-center gap-3"><a className="btn paperish button-md" href="#menu">Book a table</a><a className="btn line button-md" href="#chef">Meet the chef</a></p>
          </div>
          <Front />
          <p className="notice caption-4">Unofficial demo by Kitebright Studio</p>
        </section>

        <section id="menu" className="band wood"><Sheet /></section>

        <section id="chef" className="band chef">
          <img src="/pics/ganmian.webp" alt="A plate of Shaanxi noodles with cucumber" width={900} height={900} loading="lazy" />
          <div>
            <h2 className="heading-1">Chef Guirong Wei</h2>
            <p className="title-2">Her grandmother taught her to pull noodles. She left home for Xi&apos;an at 13, became a head chef there and came to London in 2008.</p>
            <p className="title-2">You may know her from Chef&apos;s Table: Noodles on Netflix.</p>
          </div>
        </section>

        <section id="find" className="band find">
          <div>
            <h2 className="heading-1">Next to the Tower</h2>
            <address className="title-2 not-italic"><a className="plain" href={shop.map}>{shop.address}</a><br /><a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a><br /><a className="plain" href={`mailto:${shop.email}`}>{shop.email}</a></address>
          </div>
          <dl className="hours title-2"><div><dt>Monday to Saturday</dt><dd>11.30am to 10pm</dd></div><div><dt>Sunday</dt><dd>11.30am to 9pm</dd></div></dl>
        </section>
      </main>
      <footer className="foot body-6">Unofficial demo by Kitebright Studio, a Punctum company. Dream Xi&apos;an did not commission it. The food photos are free stock photos. <a className="plain" href="/about-this-demo/">About this demo and your data</a></footer>
    </>
  );
}

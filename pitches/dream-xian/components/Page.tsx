"use client";

import { CaretLeft, CaretRight, CaretUp, Plus } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { count, dishes, money, total } from "@/lib/content";
import { ModeSwitch, useMode } from "@/lib/mode";
import { add, useOrder } from "@/lib/order";
import { STEP, by, drop, go, spin, turn, useFront } from "@/lib/turn";
import { RING, project, view } from "@/lib/view";
import Sheet, { Seal } from "./Sheet";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

/** What the front plate is. It sits in the clear middle of the turntable, above the plate. */
function Words() {
  const front = useFront(), order = useOrder(), d = dishes[front], n = order[d.key] ?? 0, Title = front === 0 ? "h1" : "h2";
  return (
    <div className="words" aria-live="polite">
      <div key={d.key} className="words-in">
        <Title className={d.name.length > 30 ? "display" : "display big"}>{d.name}</Title>
        <p className="title-2">{d.words}</p>
        {d.price && (
          <p className="mt-3 flex items-center justify-center gap-4"><strong className="heading-2">{money(d.price)}</strong>
            <button type="button" className="btn paperish button-md" onClick={() => add(d.key, 1)}><Plus weight="bold" />{n ? `Add another (${n})` : "Add to the order"}</button></p>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  const table = useRef<HTMLDivElement>(null), [ready, setReady] = useState(false), [seen, setSeen] = useState(true), [open, setOpen] = useState(false);
  const { mode, fallback } = useMode(), order = useOrder(), onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = table.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hand: { id: number; x: number; y: number; at: number; far: number; t: number; side: boolean | null } | null = null, roll = 0, rest = 0, last = performance.now();
    const px = () => view(innerWidth, innerHeight).plate * 2 * RING * Math.sin(STEP / 2);
    const down = (e: PointerEvent) => {
      if (e.button || hand || (e.target as HTMLElement).closest("button,a")) return;
      hand = { id: e.pointerId, x: e.clientX, y: e.clientY, at: turn.at, far: 0, t: performance.now(), side: null }; turn.speed = 0; el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      const x = e.clientX - hand.x, y = e.clientY - hand.y; hand.far = Math.max(hand.far, Math.hypot(x, y));
      if (hand.far < 6) return;
      hand.side ??= Math.abs(x) >= Math.abs(y); turn.held = true; el.dataset.held = "";
      const now = performance.now(), to = hand.at - (hand.side ? x : y) / px(), dt = Math.max(1, now - hand.t) / 1000;
      turn.speed += ((to - turn.at) / dt - turn.speed) * Math.min(1, dt * 18); turn.at = to; hand.t = now;
    };
    const up = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      const h = hand; hand = null; delete el.dataset.held;
      if (turn.held) { if (performance.now() - h.t > 90) turn.speed = 0; return drop(); }
      if (e.type === "pointercancel") return;
      // A press without a drag brings the plate under the finger to the front.
      const v = view(innerWidth, innerHeight); let best = -1, near = 0.56;
      dishes.forEach((_, i) => { const a = (i - turn.at) * STEP, p = project(v, RING * Math.sin(a), 0, RING * Math.cos(a)), far = Math.hypot(e.clientX - p.x, (e.clientY - p.y) / 0.79) / (v.plate * p.k); if (p.k > 0.5 && far < near) { near = far; best = i; } });
      if (best >= 0) go(best);
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; e.preventDefault();
      const now = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (now < rest) return;
      roll = Math.sign(roll) === Math.sign(d) ? roll + d : d;
      if (Math.abs(roll) >= 45) { by(Math.sign(roll)); roll = 0; rest = now + 330; }
    };
    const key = (e: KeyboardEvent) => { if (e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === "Escape") setOpen(false); if (e.key === "ArrowRight") by(1); if (e.key === "ArrowLeft") by(-1); };
    const lean = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; turn.mx = (e.clientX / innerWidth) * 2 - 1; turn.my = 1 - (e.clientY / innerHeight) * 2; };
    const shown = () => setSeen(!document.hidden);
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", key); addEventListener("pointermove", lean, { passive: true }); document.addEventListener("visibilitychange", shown);
    let raf = requestAnimationFrame(function tick(t) { spin((t - last) / 1000, calm); last = t; raf = requestAnimationFrame(tick); });
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("wheel", wheel); removeEventListener("keydown", key); removeEventListener("pointermove", lean); document.removeEventListener("visibilitychange", shown); };
  }, []);

  return (
    <main id="main" tabIndex={-1} className="seat">
      <div ref={table} className="lazy">
        {mode === "3d" && <div className={`absolute inset-0 transition-opacity duration-700 ease-settle ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden><Scene active={seen} onReady={onReady} onSlow={fallback} /></div>}
        {mode === "2d" && <Flat />}
        <div className="phone-top"><Seal /><p className="grow"><span className="heading-3 block">Dream Xi&apos;an</span><span className="caption-4">Unofficial demo by Kitebright Studio</span></p><ModeSwitch /></div>
        <Words />
        <button type="button" className="nudge left" onClick={() => by(-1)} aria-label="Turn the table back"><CaretLeft weight="bold" /></button>
        <button type="button" className="nudge right" onClick={() => by(1)} aria-label="Turn the table on"><CaretRight weight="bold" /></button>
        <p className="notice caption-4">Unofficial demo by Kitebright Studio. <span>Free stock photos. </span><a className="plain" href="/about-this-demo/">About</a></p>
      </div>
      <button type="button" className="tab" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="order"><span className="heading-4">Order sheet</span><span className="pen sum">{count(order) ? money(total(order)) : ""}</span><CaretUp weight="bold" /></button>
      <Sheet open={open} onClose={() => setOpen(false)} />
    </main>
  );
}

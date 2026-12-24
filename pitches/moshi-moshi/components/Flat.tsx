"use client";

import { useCallback, useEffect, useRef } from "react";
import { ORDER, plates } from "@/lib/content";
import { VIEW, smooth, stage } from "@/lib/stage";
import { MAX, getTray, onWish, take, useTray } from "@/lib/tray";

const GAP = 2.05, SPAN = ORDER.length * GAP;
/** Pixels in a decimetre, the same as in 3D. */
let box = { w: 1, h: 1 };
const unit = () => Math.min(box.h / VIEW.tall, box.w / VIEW.across);
type Slot = { taken: boolean; fly: number; x: number; from: number };

/** The belt drawn with pictures taken from the 3D scene. */
export default function Flat({ active }: { active: boolean }) {
  const root = useRef<HTMLDivElement>(null), slats = useRef<HTMLDivElement>(null), refs = useRef<(HTMLButtonElement | null)[]>([]), pile = useRef<(HTMLImageElement | null)[]>([]);
  const slots = useRef<Slot[]>(ORDER.map(() => ({ taken: false, fly: -1, x: 0, from: 0 }))), tray = useTray();
  const spot = (n: number) => { const u = unit(), wide = box.w / box.h > 1.15; return [box.w / u / 2 - (wide ? 1.55 : 1.05) - Math.floor(n / 12) * 1.66, -(wide ? 1.52 : 1.98) * 0.485 + (n % 12) * 0.066]; };
  const grab = useCallback((i: number) => {
    const s = slots.current[i]; if (s.taken || getTray().length >= MAX) return false;
    s.taken = true; s.fly = 0; s.from = s.x; take(ORDER[i]); return true;
  }, []);
  useEffect(() => onWish((c) => {
    let best = -1, far = box.w / unit() / 2 + 0.2;
    slots.current.forEach((s, i) => { if (ORDER[i] === c && !s.taken && Math.abs(s.x) < far) { far = Math.abs(s.x); best = i; } });
    return best >= 0 && grab(best);
  }), [grab]);
  useEffect(() => {
    if (!active) return;
    const size = () => { box = { w: root.current!.clientWidth, h: root.current!.clientHeight }; }; size(); addEventListener("resize", size);
    let last = performance.now(), raf = requestAnimationFrame(function tick(t) {
      const dt = Math.min(0.05, (t - last) / 1000), u = unit(), half = box.w / u / 2; last = t;
      slats.current!.style.transform = `translate3d(${((((stage.run % 0.6) + 0.6) % 0.6) - 0.6) * u}px,0,0)`;
      let flying = 0;
      slots.current.forEach((s, i) => {
        const b = refs.current[i]!, x = ((((i * GAP + stage.run + SPAN / 2) % SPAN) + SPAN) % SPAN) - SPAN / 2; s.x = x;
        if (s.taken && s.fly < 0 && Math.abs(x) > half + 1.2) s.taken = false;
        let px = x, py = 0; const food = b.lastElementChild as HTMLElement;
        if (s.fly >= 0) {
          s.fly += dt / 0.85;
          if (s.fly >= 1) s.fly = -1;
          else { flying++; const [tx, ty] = spot(Math.max(0, getTray().length - 1)), k = smooth(s.fly); px = s.from + (tx - s.from) * k; py = ty * k + Math.sin(Math.PI * k) * 0.75; food.style.opacity = String(1 - smooth((s.fly - 0.45) / 0.4)); }
        } else food.style.opacity = "1";
        const show = (!s.taken || s.fly >= 0) && Math.abs(px) < half + 1.3;
        b.style.visibility = show ? "visible" : "hidden"; b.style.zIndex = s.fly >= 0 ? "3" : "1";
        if (show) b.style.transform = `translate3d(${px * u}px,${-py * u}px,0)`;
      });
      const shown = getTray().length - flying; pile.current.forEach((g, n) => { if (!g) return; const [x, y] = spot(n); g.style.visibility = n < shown ? "visible" : "hidden"; g.style.transform = `translate3d(${x * u}px,${-y * u}px,0)`; });
      raf = requestAnimationFrame(tick);
    });
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, [active]);
  return (
    <div ref={root} className="flat" aria-hidden>
      <div className="slats"><div ref={slats} /></div>
      <img src="/pics/frame.webp" alt="" width={2380} height={782} className="frame" />
      <div className="linen" />
      {ORDER.map((c, i) => (
        <button key={i} type="button" tabIndex={-1} className="dish" ref={(b) => { refs.current[i] = b; }} onClick={() => grab(i)}><img src={`/pics/empty-${plates[c].key}.webp`} alt="" width={480} height={296} /><img src={`/pics/${plates[c].key}.webp`} alt="" width={480} height={296} /></button>
      ))}
      {tray.map((c, n) => <img key={n} src={`/pics/empty-${plates[c].key}.webp`} alt="" width={480} height={296} className="dish top" ref={(g) => { pile.current[n] = g; }} />)}
    </div>
  );
}

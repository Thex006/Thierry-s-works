"use client";

import { ArrowsOutCardinal, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Look, finishes, mailto, nameOf } from "@/lib/content";
import { useMode } from "@/lib/mode";
import { Room } from "@/lib/room";

const file = (dir: string, l: Look) => `/${dir}/${l.door}-${l.top}-${l.floor}.webp`;
const start: Look = { door: "sage", top: "white", floor: "oak" };

function Still({ look }: { look: Look }) {
  const [shown, setShown] = useState([file("flat", start)]);
  const src = file("flat", look);
  useEffect(() => {
    let live = true;
    const i = new Image();
    i.src = src;
    i.decode().catch(() => {}).then(() => { if (live) setShown((s) => (s[s.length - 1] === src ? s : [s[s.length - 1], src])); });
    return () => { live = false; };
  }, [src]);
  return <>{shown.map((s) => <img key={s} src={s} alt="" className="still" />)}</>;
}

function Around({ look }: { look: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room | null>(null);
  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState(true);
  const [near, setNear] = useState(false);
  const { fallback } = useMode();

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "900px 0px" });
    io.observe(canvas.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    const c = canvas.current!;
    let r: Room;
    try { r = new Room(c, () => setReady(true)); } catch { fallback(); return; }
    room.current = r;
    const ro = new ResizeObserver(() => r.resize());
    ro.observe(c); r.resize();
    return () => { ro.disconnect(); r.close(); room.current = null; };
  }, [near, fallback]);
  useEffect(() => { if (near) void room.current?.show(file("look", look)).catch(() => {}); }, [look, near]);

  const drag = useRef<{ x: number; y: number } | null>(null);
  const move = useCallback((dx: number, dy: number) => { setHint(false); room.current?.look(dx, dy); }, []);
  return (
    <>
      <canvas
        ref={canvas} tabIndex={0} role="img" aria-label="The kitchen in your finishes. Drag or use the arrow keys to look around."
        className={`around ${ready ? "is-ready" : ""}`}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const k = 88 / Math.max(e.currentTarget.clientWidth, e.currentTarget.clientHeight * 1.4); move(-(e.clientX - d.x) * k, (e.clientY - d.y) * k); drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        onKeyDown={(e) => { const k = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { e.preventDefault(); move(k[0], k[1]); } }}
      />
      <div className={`hint button-md ${ready && hint ? "is-on" : ""}`}><ArrowsOutCardinal size={20} weight="bold" aria-hidden /> Drag to look around</div>
    </>
  );
}

export default function Finishes() {
  const { mode } = useMode();
  const [look, setLook] = useState<Look>(start);
  const names = nameOf(look);
  const warm = (l: Look) => { const i = new Image(); i.src = file(mode === "3d" ? "look" : "flat", l); };
  return (
    <div>
      <div className="viewer">{mode === "3d" ? <Around look={look} /> : mode === "2d" ? <Still look={look} /> : null}</div>
      <div className="picks">
        {finishes.map((f, i) => (
          <fieldset key={f.key}>
            <legend className="body-1"><span className="text-mute">{f.label}</span> <span aria-live="polite">{names[i]}</span></legend>
            <div className="mt-3 flex gap-2">
              {f.options.map((o) => {
                const next = { ...look, [f.key]: o.id };
                return <button key={o.id} type="button" className="swatch" aria-pressed={look[f.key] === o.id} aria-label={o.name} title={o.name} style={{ background: o.swatch }} onPointerEnter={() => warm(next)} onFocus={() => warm(next)} onClick={() => setLook(next)} />;
              })}
            </div>
          </fieldset>
        ))}
        <a className="btn button-lg justify-center" href={mailto("A kitchen I like", `Hello Mark,\n\nI tried some finishes on the website and I like this one:\n\nDoors: ${names[0]}\nStone: ${names[1]}\nFloor: ${names[2]}\n\nCan we book a first meeting at the showroom?\n\nMy name:\nMy phone number:\n`)}><EnvelopeSimple size={22} weight="bold" aria-hidden /> Send us this look</a>
      </div>
    </div>
  );
}

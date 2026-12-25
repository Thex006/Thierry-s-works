"use client";

import { EnvelopeSimple, HandGrabbing } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { ROOM, ROOMS } from "@/lib/looks";
import { quad, type Quad } from "@/lib/quad";
import { GROUTS, LAYS, mail, rgb, STYLES } from "@/lib/shop";

const FLOORS = STYLES.filter((s) => s.id !== "brick");
const swatch = (id: string) => ({ backgroundImage: `url(/flat/s-${id}.webp)` });

/** Pick a tile and see it on a sunny floor, then count how many you need. */
export function Planner() {
  const canvas = useRef<HTMLCanvasElement>(null), room = useRef<Quad | null>(null), look = useRef({ x: 0.1, y: -0.4 }), wave = useRef(0), first = useRef(true);
  const [id, setId] = useState("victorian"), style = FLOORS.find((s) => s.id === id)!, [size, setSize] = useState(style.sizes[0]), [lay, setLay] = useState(style.lays[0]), [grout, setGrout] = useState(style.grout), [area, setArea] = useState(12), [plain, setPlain] = useState(false);
  const [w, h] = size, count = Math.ceil((area * 1.1) / (((w + style.joint) * (h + style.joint)) / 1e6));

  const pick = (next: string) => { const s = FLOORS.find((f) => f.id === next)!; setId(next); setSize(s.sizes[0]); setLay(s.lays[0]); setGrout(s.grout); };
  useEffect(() => { // the Styles section sends its choice here
    const on = (e: Event) => pick((e as CustomEvent<string>).detail); window.addEventListener("tile", on); return () => window.removeEventListener("tile", on);
  }, []);
  const aim = () => { const tall = (canvas.current?.clientWidth ?? 2) < (canvas.current?.clientHeight ?? 1); return { uLook: [look.current.x, look.current.y, tall ? 0.72 : 0.5] }; };
  useEffect(() => {
    const el = canvas.current!; let seen: IntersectionObserver | null = null;
    seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen?.disconnect(); room.current = quad(el, ROOM); if (!room.current) setPlain(true); else el.dispatchEvent(new Event("begin")); }, { rootMargin: "400px" });
    seen.observe(el); return () => { seen?.disconnect(); room.current?.stop(); room.current = null; };
  }, []);
  useEffect(() => {
    const el = canvas.current!; let f = 0;
    const show = () => {
      const [a, b, c, d] = (style.colours ?? ["#ffffff"]).map((x) => [...rgb(x), 1]), still = matchMedia("(prefers-reduced-motion: reduce)").matches, from = performance.now(); cancelAnimationFrame(f);
      room.current?.draw({ ...ROOMS, ...aim(), uEye: [3.3, 1.55, 0.35], tPic: `/tile/${style.pic ?? "cement"}.webp`, uKind: style.kind, uSpan: style.span ?? 1, uGloss: style.gloss, uSize: [w / 1000, h / 1000], uGap: style.joint / 1000, uLay: lay, uGrout: rgb(GROUTS[grout][1]).map((v) => v * v), uC0: a, uC1: b ?? a, uC2: c ?? a, uC3: d ?? a });
      const step = (t: number) => { wave.current = still ? 99 : 1.2 + ((t - from) / 900) ** 1.6 * 9; room.current?.draw({ uWave: wave.current }); if (wave.current < 12) f = requestAnimationFrame(step); else room.current?.draw({ uWave: 99 }); };
      f = requestAnimationFrame(step);
    };
    el.addEventListener("begin", show); if (room.current) show(); return () => { el.removeEventListener("begin", show); cancelAnimationFrame(f); };
  // the grout colour changes without laying the floor again
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, w, h, lay]);
  useEffect(() => { if (first.current) { first.current = false; return; } room.current?.draw({ uGrout: rgb(GROUTS[grout][1]).map((v) => v * v) }); }, [grout]);

  const turn = (dx: number, dy: number) => { const l = look.current; l.x = Math.max(-1.1, Math.min(1.1, l.x + dx)); l.y = Math.max(-1.05, Math.min(0.15, l.y + dy)); room.current?.draw(aim()); };
  const drag = (e: React.PointerEvent) => { if (e.buttons) turn(-e.movementX * 0.0035, e.pointerType === "mouse" ? e.movementY * 0.0035 : 0); };
  const keys = (e: React.KeyboardEvent) => { const d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (d) { e.preventDefault(); turn(d[0], d[1]); } };
  const text = `Hello,\n\nPlease can you send me a price for this floor?\n\nStyle: ${style.name}\nTile size: ${w} x ${h} mm\nLaid: ${LAYS[lay].toLowerCase()}\nGrout: ${GROUTS[grout][0].toLowerCase()}\nArea: ${area} square metres, about ${count.toLocaleString("en-GB")} tiles with 10% spare\n\nMy name:\nMy phone number:\n`;

  return (
    <div className="plan">
      <div className="view">
        <canvas ref={canvas} tabIndex={0} role="img" aria-label={`A sunny hall with a ${style.name.toLowerCase()} tile floor, ${w} by ${h} millimetres. Use the arrow keys to look around.`} onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag} onKeyDown={keys} />
        {plain ? <img src="/flat/hall.webp" alt="A sunny hall with a patterned tile floor" /> : <p className="grab"><HandGrabbing weight="fill" size={20} /> Drag to look around</p>}
      </div>
      <form className="picks" onSubmit={(e) => e.preventDefault()}>
        <h2>See the floor before you buy it</h2>
        <fieldset className="chips"><legend>Tile: <b>{style.name}</b></legend>{FLOORS.map((s) => <label key={s.id} title={s.name}><input type="radio" name="tile" checked={s.id === id} onChange={() => pick(s.id)} /><span style={swatch(s.id)}><i className="sr-only">{s.name}</i></span></label>)}</fieldset>
        <fieldset className="row"><legend>Size in mm</legend>{style.sizes.map(([a, b]) => <label key={`${a}${b}`}><input type="radio" name="size" checked={a === w && b === h} onChange={() => setSize([a, b])} /><span>{a} × {b}</span></label>)}</fieldset>
        {style.lays.length > 1 && <fieldset className="row"><legend>Laid</legend>{style.lays.map((l) => <label key={l}><input type="radio" name="lay" checked={l === lay} onChange={() => setLay(l)} /><span>{LAYS[l]}</span></label>)}</fieldset>}
        <fieldset className="dots"><legend>Grout: <b>{GROUTS[grout][0]}</b></legend>{GROUTS.map(([n, c], i) => <label key={n} title={n}><input type="radio" name="grout" checked={i === grout} onChange={() => setGrout(i)} /><span style={{ background: c }}><i className="sr-only">{n}</i></span></label>)}</fieldset>
        <label className="area"><span>Floor area <b>{area} m²</b></span><input type="range" min={1} max={120} value={area} onChange={(e) => setArea(+e.target.value)} /></label>
        <div className="sum"><p aria-live="polite"><strong>{count.toLocaleString("en-GB")}</strong> <span>{count === 1 ? "tile" : "tiles"}, with 10% spare for cuts</span></p><a className="btn" href={mail(`Price for a ${style.name.toLowerCase()} floor, ${area} m²`, text)}><span>Ask for a price</span> <EnvelopeSimple weight="fill" size={20} /></a></div>
      </form>
    </div>
  );
}

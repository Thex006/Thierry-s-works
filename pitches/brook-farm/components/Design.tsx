"use client";

import { PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

type C = readonly [number, number, number];
const MEAT: Record<string, C> = { Pork: [0.6, 0.36, 0.25], Beef: [0.33, 0.15, 0.09], Lamb: [0.42, 0.22, 0.155], Venison: [0.27, 0.105, 0.07] };
const BITS: Record<string, readonly [C, C]> = { Leek: [[0.3, 0.46, 0.12], [0.62, 0.7, 0.36]], Cranberry: [[0.45, 0.012, 0.03], [0.26, 0.006, 0.02]], Mint: [[0.07, 0.2, 0.035], [0.11, 0.27, 0.06]], Chilli: [[0.6, 0.035, 0.012], [0.42, 0.02, 0.01]], Jalapeño: [[0.17, 0.36, 0.05], [0.3, 0.45, 0.1]] };
const SHAPES = ["Links", "Cumberland style ring", "Not sure yet"], N = 460;
const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`).toLowerCase();

/** Choose what goes in, and see the slice change. The list goes out in the visitor's own email. */
export function Design({ mail, tel }: { mail: string; tel: string }) {
  const [meat, setMeat] = useState("Pork"), [bits, setBits] = useState<string[]>(["Leek"]), [shape, setShape] = useState(SHAPES[0]), [more, setMore] = useState(""), [much, setMuch] = useState(""), [who, setWho] = useState(""), pic = useRef<HTMLCanvasElement>(null), grain = useRef<Uint8ClampedArray | null>(null), [there, setThere] = useState(false);
  useEffect(() => {
    const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(i, 0, 0, 700, 700, 0, 0, N, N); grain.current = g.getImageData(0, 0, N, N).data; setThere(true); }; i.src = "/set/mince.webp";
  }, []);
  useEffect(() => {
    const g = pic.current?.getContext("2d"), t = grain.current; if (!g || !t) return;
    const out = g.createImageData(N, N), base = MEAT[meat], sort = bits.map((b) => BITS[b]), at = (x: number, y: number) => t[(Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))) * 4 + 1] / 255;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4, dx = (x / N) * 2 - 1, dy = (y / N) * 2 - 1, a = Math.atan2(dy, dx), l = Math.hypot(dx, dy) / (0.965 + 0.012 * Math.sin(a * 3 + 1) + 0.006 * Math.sin(a * 7)); if (l > 1) continue;
      const r = t[k] / 255, h = t[k + 1] / 255, b = t[k + 2] / 255, slope = (at(x + 2, y + 2) - at(x - 2, y - 2)) * 2.2, light = Math.max(0.25, 0.92 - slope) * (1.08 - 0.3 * l * l); let c: number[] = base.map((v) => v * (0.55 + 0.85 * r)); const fat = Math.min(1, Math.max(0, (r - 0.8) / 0.13)) * 0.5; c = c.map((v, i) => v + ([0.8, 0.62, 0.47][i] - v) * fat);
      if (b > 0.02 && sort.length) { const room = 0.4 / sort.length, n = Math.floor(b / room); if (n < sort.length) { const s = sort[n][b % room < room * 0.55 ? 0 : 1]; c = s.map((v) => v * (0.5 + 0.5 * h)); } }
      const skin = Math.min(1, Math.max(0, (l - 0.945) / 0.025)), wet = Math.max(0, -slope - 0.42) * 0.9; for (let i = 0; i < 3; i++) out.data[k + i] = 255 * Math.min(1, (c[i] * light * 1.12 * (1 - skin) + [0.2, 0.07, 0.02][i] * skin * (1.1 - dy * 0.5) + wet * (1 - skin)) ** 0.4545); out.data[k + 3] = 255 * Math.min(1, (1 - l) * N * 0.5);
    }
    g.putImageData(out, 0, 0);
  }, [meat, bits, there]);
  const name = `${meat}${bits.length ? ` with ${list(bits)}` : ", nothing else"}`, letter = `Hello,\n\nI have an idea for a sausage. Could you make it?\n\nMeat: ${meat.toLowerCase()}\nIn it: ${bits.length ? list(bits) : "nothing else"}${more ? `\nAlso: ${more}` : ""}\nShape: ${shape.toLowerCase()}${much ? `\nHow much: ${much}` : ""}\n\nPlease tell me what is possible and what it would cost.\n\n${who || "(name and phone number)"}`;
  return (
    <section id="design" className="part design">
      <div className="board"><div><canvas ref={pic} width={N} height={N} role="img" aria-label={`A slice of the sausage: ${name}`} /><p aria-live="polite">{name}</p></div></div>
      <div className="choices">
        <h2>Design your sausage</h2>
        <fieldset><legend>Which meat?</legend>{Object.keys(MEAT).map((m) => <label key={m} className="pick"><input type="radio" name="meat" checked={meat === m} onChange={() => setMeat(m)} /><span>{m}</span></label>)}</fieldset>
        <fieldset><legend>What goes in? Up to three.</legend>{Object.keys(BITS).map((b) => <label key={b} className="pick"><input type="checkbox" checked={bits.includes(b)} disabled={bits.length > 2 && !bits.includes(b)} onChange={() => setBits((o) => (o.includes(b) ? o.filter((x) => x !== b) : [...o, b]))} /><span>{b}</span></label>)}</fieldset>
        <label className="field">Something else?<input value={more} onChange={(e) => setMore(e.target.value)} placeholder="Apple, smoked paprika, no pepper" /></label>
        <fieldset><legend>Which shape?</legend>{SHAPES.map((s) => <label key={s} className="pick"><input type="radio" name="shape" checked={shape === s} onChange={() => setShape(s)} /><span>{s}</span></label>)}</fieldset>
        <div className="two"><label className="field">How much?<input value={much} onChange={(e) => setMuch(e.target.value)} placeholder="20 kilos a week" /></label><label className="field">Your name and phone<input value={who} onChange={(e) => setWho(e.target.value)} autoComplete="name" /></label></div>
        <p className="acts"><a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent(`Sausage idea: ${name}`)}&body=${encodeURIComponent(letter)}`}><span>Email this idea</span> <PaperPlaneTilt weight="fill" size={20} /></a><a href={tel}><Phone weight="fill" size={18} style={{ display: "inline", verticalAlign: -2 }} /> Or ring 020 8888 7447</a></p>
        <p className="small">It opens your own email with the idea in it. Nothing is sent before you press send.</p>
      </div>
    </section>
  );
}

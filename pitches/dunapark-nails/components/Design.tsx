"use client";

import { EnvelopeSimple, HandPalm } from "@phosphor-icons/react";
import { useState } from "react";
import { COLOURS, FINGERS, ft, GELS, MAIL, SHAPES, type Gel } from "@/lib/shop";

type Shape = (typeof SHAPES)[number][0];
/* One nail 100 wide and h high, base at the bottom. */
const outline = (s: Shape, h: number) => {
  const base = `C100 ${h - 6} 84 ${h} 50 ${h} C16 ${h} 0 ${h - 6} 0 ${h - 34}`, top = { mandula: `M0 78 C0 40 26 0 50 0 C74 0 100 40 100 78`, kerek: `M0 62 C0 22 20 0 50 0 C80 0 100 22 100 62`, kocka: `M0 14 C0 4 4 0 14 0 L86 0 C96 0 100 4 100 14`, balerina: `M0 90 L20 9 C22 2 26 0 34 0 L66 0 C74 0 78 2 80 9 L100 90` }[s];
  return `${top} L100 ${h - 34} ${base} Z`;
};
const SIZE = [[118, 190], [96, 226], [102, 250], [96, 232], [78, 180]];

function Nail({ i, colour, gel, shape, on }: { i: number; colour: string; gel: Gel; shape: Shape; on: boolean }) {
  const [w, h] = SIZE[i], H = h / w * 100, d = outline(shape, H), id = `n${i}`;
  return (
    <svg viewBox={`-6 -6 112 ${H + 12}`} style={{ width: `calc(${w}px * var(--k))` }} aria-hidden>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".42" /><stop offset=".22" stopColor="#000" stopOpacity="0" /><stop offset=".72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".46" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="1" x2="0" y2="0"><stop offset=".12" stopColor="#fff" stopOpacity="0" /><stop offset=".72" stopColor="#fff" stopOpacity=".78" /></linearGradient>
        <linearGradient id={`${id}e`} x1="0" y1=".2" x2="1" y2=".8"><stop offset=".22" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".92" /><stop offset=".78" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}k`} x1="0" x2="1"><stop offset="0" stopColor="#10131f" /><stop offset=".18" stopColor="#f4f7fb" /><stop offset=".34" stopColor="#7d8798" /><stop offset=".5" stopColor="#ffffff" /><stop offset=".66" stopColor="#4d5566" /><stop offset=".84" stopColor="#e8edf5" /><stop offset="1" stopColor="#1c2130" /></linearGradient>
        <filter id={`${id}g`} x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="2" seed={i + 3} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 9 -5.2" /></filter>
        <filter id={`${id}b`}><feGaussianBlur stdDeviation="2.6" /></filter>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x="-5" y="-5" width="110" height={H + 10} fill={colour} />
        {gel === "thermo" && <rect x="-5" y="-5" width="110" height={H + 10} fill={`url(#${id}t)`} />}
        {gel === "krom" && <rect x="-5" y="-5" width="110" height={H + 10} fill={`url(#${id}k)`} style={{ mixBlendMode: "hard-light" }} opacity=".86" />}
        {gel === "tigris" && <rect x="-5" y="-5" width="110" height={H + 10} fill={`url(#${id}e)`} style={{ mixBlendMode: "soft-light" }} />}
        {gel === "tigris" && <rect x="-5" y="-5" width="110" height={H + 10} fill={`url(#${id}e)`} opacity=".4" />}
        <rect x="-5" y="-5" width="110" height={H + 10} fill={`url(#${id}s)`} opacity={gel === "neon" ? 0.35 : 1} />
        {gel === "neon" && <rect x="-5" y="-5" width="110" height={H + 10} fill={colour} style={{ mixBlendMode: "screen" }} opacity=".55" />}
        {gel === "csillam" && <rect x="-5" y="-5" width="110" height={H + 10} filter={`url(#${id}g)`} opacity=".85" />}
        <path d={`M27 ${H * 0.86} C20 ${H * 0.6} 22 ${H * 0.34} 36 ${H * 0.13} C33 ${H * 0.34} 31 ${H * 0.6} 36 ${H * 0.84} Z`} fill="#fff" opacity=".82" filter={`url(#${id}b)`} />
      </g>
      {on && <path d={d} fill="none" stroke="#0e1436" strokeWidth="4" transform={`translate(-3.500 -3.500) scale(1.07 ${1 + 7 / H})`} />}
    </svg>
  );
}

/** Five nails to paint. The list knows which gels the design needs, and what they cost in the shop. */
export default function Design() {
  const [shape, setShape] = useState<Shape>("mandula"), [at, setAt] = useState(2), [set, setSet] = useState<{ c: number; g: Gel }[]>([{ c: 3, g: "sima" }, { c: 3, g: "sima" }, { c: 7, g: "tigris" }, { c: 1, g: "csillam" }, { c: 3, g: "sima" }]), me = set[at];
  const change = (x: Partial<{ c: number; g: Gel }>) => setSet(set.map((q, i) => (i === at ? { ...q, ...x } : q)));
  const need = set.reduce<{ key: string; colour: string; gel: (typeof GELS)[number]; on: string[] }[]>((l, q, i) => { const key = `${q.c}${q.g}`, old = l.find((x) => x.key === key); if (old) old.on.push(FINGERS[i]); else l.push({ key, colour: COLOURS[q.c][0], gel: GELS.find((g) => g.id === q.g)!, on: [FINGERS[i]] }); return l; }, []), sum = need.reduce((s, q) => s + q.gel.price, 0);
  const name = SHAPES.find(([s]) => s === shape)![1], mail = `mailto:${MAIL}?subject=${encodeURIComponent("Színek egy szetthez")}&body=${encodeURIComponent(`Kedves Dunapark Nails!\n\nEzekhez a színekhez keresek zselét:\n\n${need.map((q) => `- ${q.gel.gel}, 4 ml, ${q.colour.toLowerCase()} (${q.on.join(", ").toLowerCase()})`).join("\n")}\n\nForma: ${name.toLowerCase()}\n\nVan mindegyik raktáron? Mikor mehetek érte?\n\nTelefonszámom: \n\nKöszönöm!`)}`;
  return (
    <section id="szett" className="part design">
      <div className="top"><h2>Fesd ki, mielőtt megveszed</h2><p className="lead">Válassz egy körmöt, adj neki színt és hatást. Alatta látod, melyik zselé kell hozzá, és mennyibe kerül.</p></div>
      <div className="hand" role="radiogroup" aria-label="Melyik köröm?">
        {FINGERS.map((f, i) => <label key={f} className="pick"><input type="radio" name="ujj" checked={at === i} onChange={() => setAt(i)} /><Nail i={i} shape={shape} colour={COLOURS[set[i].c][1]} gel={set[i].g} on={at === i} /><span>{f}</span></label>)}
      </div>
      <div className="tools">
        <div className="sets">
          <fieldset className="dabs"><legend>Szín: {COLOURS[me.c][0].toLowerCase()}</legend>{COLOURS.map(([n, c], i) => <label key={n} className="pick" title={n}><input type="radio" name="szin" aria-label={n} checked={me.c === i} onChange={() => change({ c: i })} /><span style={{ "--c": c } as React.CSSProperties} /></label>)}</fieldset>
          <fieldset><legend>Hatás</legend>{GELS.map((g) => <label key={g.id} className="pick"><input type="radio" name="hatas" checked={me.g === g.id} onChange={() => change({ g: g.id })} /><span>{g.name}</span></label>)}</fieldset>
          <fieldset><legend>Forma</legend>{SHAPES.map(([s, n]) => <label key={s} className="pick"><input type="radio" name="forma" checked={shape === s} onChange={() => setShape(s)} /><span>{n}</span></label>)}</fieldset>
          <button className="btn line" onClick={() => setSet(set.map(() => me))}><HandPalm weight="bold" size={22} /> Mind az öt legyen ilyen</button>
        </div>
        <div className="need" aria-live="polite">
          <h3>Ez kell hozzá</h3>
          <ul>{need.map((q) => <li key={q.key}><div><b>{q.gel.gel}, {q.colour.toLowerCase()}</b><span>4 ml, {q.on.join(", ").toLowerCase()}</span></div><em>{ft(q.gel.price)}</em></li>)}</ul>
          <p className="sum"><span>Összesen</span><b>{ft(sum)}</b></p>
          <a className="btn" href={mail}><EnvelopeSimple weight="bold" size={22} /> Megírom az üzletnek</a>
        </div>
      </div>
    </section>
  );
}

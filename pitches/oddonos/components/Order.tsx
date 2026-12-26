"use client";

import { PaperPlaneTilt } from "@phosphor-icons/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { FLAVOURS, SIZES, box, css, dark, flavour } from "@/lib/cake";
import { SHOPS } from "@/lib/shops";

export const useCake = () => useSyncExternalStore(box.on, box.get, box.get);

/** What to write on it. The cake in the film and the one in the order form follow. */
export function Words({ label }: { label: string }) {
  const cake = useCake(), [own, setOwn] = useState("");
  return <label className="field"><span>{label}</span><input value={own} maxLength={32} placeholder={cake.words} onChange={(e) => { setOwn(e.target.value); box.set({ words: e.target.value }); }} /></label>;
}
/** Up to two flavours; a third pushes out the first. */
export function Pick({ some }: { some?: number }) {
  const { flavours } = useCake();
  return <div className="tubs">{FLAVOURS.slice(0, some).map((f) => <label key={f.id} className="pick tub" style={{ "--f": css(f.id), color: dark(f.id) ? "#fff" : "#111" } as React.CSSProperties}><input type="checkbox" checked={flavours.includes(f.id)} onChange={() => box.set({ flavours: flavours.includes(f.id) ? (flavours.length > 1 ? flavours.filter((x) => x !== f.id) : flavours) : [...flavours, f.id].slice(-2) })} /><span>{f.name}</span></label>)}</div>;
}

const day = (d: Date) => d.toISOString().slice(0, 10);
export function Order({ mail }: { mail: string }) {
  const { size, flavours, words } = useCake(), s = SIZES[size], [sponge, setSponge] = useState(true), [shop, setShop] = useState(SHOPS[0].name), [date, setDate] = useState(""), [phone, setPhone] = useState(""), [first, setFirst] = useState("");
  useEffect(() => { const d = new Date(Date.now() + 3 * 864e5); setFirst(day(d)); setDate(day(d)); }, []);
  const one = flavours[0], two = flavours[1] ?? flavours[0], writes = size > 0 && words.trim(), when = date && new Date(date + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), R = s.cm * 5, n = Math.round(s.cm * 0.95), top = dark(two) ? "#f6e3bd" : "#3b1c10";
  const lines = (() => { const out: string[] = [], room = Math.max(9, Math.ceil(words.length / 3)); for (const w of words.trim().split(/\s+/)) { const l = out[out.length - 1]; if (l && (l + " " + w).length <= room) out[out.length - 1] = `${l} ${w}`; else out.push(w); } return out; })(), fs = Math.min((R * 1.05) / lines.length, (R * 3.3) / Math.max(5, ...lines.map((l) => l.length)));
  const letter = `Hello,\n\nI'd like to order an ice cream cake.\n\n1. Size: ${s.name}, ${s.cm} cm, serves ${s.serves}, £${s.price}\n2. Flavours: ${flavours.map((f) => flavour(f).name).join(" and ")}${sponge ? "" : "\n   Without the sponge at the bottom, please"}\n3. Writing on top: ${writes ? words.trim() : "none"}\n4. Collecting from: ${shop}\n5. Date: ${when}\n6. My phone number: ${phone || "(please add)"}\n\nPlease let me know if that works.\n\nThank you!`;
  return (
    <section id="cake" className="part cake" style={{ "--one": css(one), "--two": css(two), color: dark(one) ? "#fff" : "#101010" } as React.CSSProperties}>
      <div className="see">
        <svg viewBox="0 0 360 430" role="img" aria-label={`${s.name} cake, ${s.cm} centimetres across, ${flavours.map((f) => flavour(f).name).join(" and ")}${writes ? `, with the words ${words}` : ""}`}>
          <circle cx="180" cy="180" r="176" fill="#fff" />
          <g className="grow"><circle cx="180" cy="180" r={R} fill={css(two)} /><circle cx="180" cy="180" r={R - 4} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="3" />
            {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = 180 + Math.cos(a) * (R - 13), y = 180 + Math.sin(a) * (R - 13); return <g key={i} fill={css(one)}><circle cx={x} cy={y} r="11.5" /><circle cx={x - 1.5} cy={y - 1.5} r="6.5" fill="#fff" fillOpacity=".2" /><circle cx={x - 2} cy={y - 2} r="2.6" fill="#fff" fillOpacity=".35" /></g>; })}
            {writes && <g className="piped" fontSize={fs} stroke={top} fill={top} strokeWidth={Math.max(2, fs * 0.055)}>{lines.map((l, i) => <text key={i} x="180" y={180 + (i - (lines.length - 1) / 2) * fs * 0.86 + fs * 0.24}>{l}</text>)}</g>}</g>
          <rect x={180 - R - 12} y="364" width={R * 2 + 24} height="64" rx="12" fill="#fff" /><g transform={`translate(${180 - R} 376)`}><rect width={R * 2} height="40" rx="3" fill={css(two)} /><rect y={sponge ? 13 : 20} width={R * 2} height={sponge ? 16 : 20} fill={css(one)} />{sponge && <rect y="29" width={R * 2} height="11" fill="#c98f45" />}</g>
        </svg>
        <p className="what"><b>{s.cm} cm</b> across, 4 cm high, serves {s.serves}</p>
      </div>
      <form className="fill-in" onSubmit={(e) => e.preventDefault()}>
        <h2>Order a cake</h2>
        <fieldset><legend>Size</legend><div className="sizes">{SIZES.map((x, i) => <label key={x.id} className="pick size"><input type="radio" name="size" checked={i === size} onChange={() => box.set({ size: i })} /><span><b>{x.id}</b>{x.serves}<i>£{x.price}</i></span></label>)}</div></fieldset>
        <fieldset><legend>Up to two flavours</legend><Pick /></fieldset>
        <label className="tick"><input type="checkbox" checked={sponge} onChange={() => setSponge(!sponge)} /> A layer of sponge at the bottom (wheat and egg)</label>
        {size > 0 ? <Words label="Writing on top" /> : <p className="small">Writing fits on medium cakes and larger.</p>}
        <div className="row"><label className="field"><span>Collect from</span><select value={shop} onChange={(e) => setShop(e.target.value)}>{SHOPS.map((x) => <option key={x.name}>{x.name}</option>)}</select></label>
          <label className="field"><span>On</span><input type="date" min={first} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field"><span>Your phone</span><input type="tel" value={phone} autoComplete="tel" onChange={(e) => setPhone(e.target.value)} /></label></div>
        <p className="acts"><a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent("Ice cream cake order")}&body=${encodeURIComponent(letter)}`}><PaperPlaneTilt weight="fill" size={20} /> Write my order, £{s.price}</a><span className="small">Needs 2 to 3 days. You pay when you collect.</span></p>
      </form>
    </section>
  );
}

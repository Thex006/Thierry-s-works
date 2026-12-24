"use client";

import { ArrowRight, EnvelopeSimple, MagnifyingGlass, MapPin, Phone, Plus, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { GAS, STOCK } from "@/lib/stock";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const links = [["#parts", "Parts"], ["#pressure", "Pressure"], ["#branches", "Branches"]] as const;
const ways = [
  { say: "Cold starts in the coil", text: "Inside the pipe the gas boils at minus 25, and takes the heat out of everything around it.", read: ["−25 °C", "1.0 bar"], pic: "frost", alt: "Ice crystals growing over a bent copper pipe" },
  { say: "Then it gets squeezed", text: "Two steel spirals push the gas to the middle. It goes in cold and comes out too hot to touch.", read: ["78 °C", "12.7 bar"], pic: "scroll", alt: "The two spirals of a scroll compressor, blue outside and glowing orange in the middle" },
  { say: "The heat leaves here", text: "The fan pulls air through the fins until the gas turns back into liquid.", read: ["40 °C", "12.7 bar"], pic: "fan", alt: "A condenser with a big fan standing in the snow at sunrise, glowing orange inside" },
  { say: "One tiny hole", text: "The needle lets a little through. The pressure drops, and the temperature drops with it.", read: ["−25 °C", "1.0 bar"], pic: "needle", alt: "A steel needle in the small brass hole of an expansion valve" },
] as const;
const branches = [
  { town: "Surbiton", lines: ["72–76 Brighton Road", "Surbiton, Surrey KT6 5PS"], tel: "020 8399 7151", to: "+442083997151" },
  { town: "Edinburgh", lines: ["31 Peffer Place, Peffer Industrial Estate", "Craigmillar, Edinburgh EH16 4BB"], tel: "0131 659 5333", to: "+441316595333" },
];
type Item = { id: number; name: string; note: string; n: number };
type Add = (name: string, note?: string) => void;

/** Pressure for a temperature: what the gauge should show. */
function Pressure({ add }: { add: Add }) {
  const [gas, setGas] = useState("R290"), [want, setWant] = useState(-25), [done, setDone] = useState("");
  const g = GAS[gas], top = g.low + g.bar.length - 1, t = Math.min(want, top), bar = g.bar[t - g.low], full = Math.max(...g.bar) > 40 ? 80 : 50, shown = Math.max(-1, bar), deg = -135 + (270 * (shown + 1)) / (full + 1), psi = bar * 14.5038;
  const at = (v: number, r: number) => { const a = ((-135 + (270 * (v + 1)) / (full + 1) - 90) * Math.PI) / 180; return [(120 + r * Math.cos(a)).toFixed(2), (120 + r * Math.sin(a)).toFixed(2)]; };
  const step = full / 10, ticks = Array.from({ length: 51 }, (_, i) => (i * full) / 50), num = (v: number, d = 1) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}`, deg1 = `${t < 0 ? "minus " : ""}${Math.abs(t)} degrees`;
  return (
    <div className="gauge">
      <svg viewBox="0 0 240 240" className="dial" role="img" aria-label={`Gauge showing ${num(bar)} bar`}>
        <circle cx="120" cy="120" r="117" className="case" /><circle cx="120" cy="120" r="107" className="glass" />
        {ticks.map((v, i) => { const [a, b] = at(v, 100), [c, d] = at(v, i % 5 ? 94 : 86); return <line key={i} x1={a} y1={b} x2={c} y2={d} className={i % 5 ? "tick" : "tick big1"} />; })}
        {Array.from({ length: 11 }, (_, i) => { const [x, y] = at(i * step, 70); return <text key={i} x={x} y={y} dy="4.500" textAnchor="middle">{i * step}</text>; })}
        <text x="120" y="172" textAnchor="middle" className="unit">bar</text>
        <g className="hand" style={{ transform: `rotate(${deg}deg)` }}><path d="M120 132 L117.200 120 L119.400 32 L120.600 32 L122.800 120 Z" /></g><circle cx="120" cy="120" r="8" className="boss" />
      </svg>
      <div className="step">
        <fieldset><legend>Refrigerant</legend><div className="chips">{Object.keys(GAS).map((k) => <label key={k} className="chip"><input type="radio" name="gas" className="sr-only" checked={k === gas} onChange={() => { setGas(k); setDone(""); }} />{k}</label>)}</div></fieldset>
        <label className="slide">Evaporating or condensing at {t < 0 ? "−" : ""}{Math.abs(t)} °C<input type="range" min={g.low} max={top} value={t} onChange={(e) => { setWant(Number(e.target.value)); setDone(""); }} aria-valuetext={deg1} /></label>
        <div className="answer" aria-live="polite"><p className="big">{num(bar)} bar</p><p>{num(psi, psi > 20 || psi < -9 ? 0 : 1)} psi on the gauge. {gas}{g.name && ` (${g.name.toLowerCase()})`} boils and condenses at {t < 0 ? "−" : ""}{Math.abs(t)} °C at this pressure.</p></div>
        <button type="button" className="btn" onClick={() => { add("Refrigerants", gas); setDone(`${gas} is on your list.`); }}>Put {gas} on my list <Plus weight="bold" size={20} /></button>
        <p className="small" role="status">{done || "Dew point pressure, at sea level. A quick guide, always check the label and the maker’s chart."}</p>
      </div>
    </div>
  );
}

function Parts({ list, setList, add }: { list: Item[]; setList: React.Dispatch<React.SetStateAction<Item[]>>; add: Add }) {
  const [group, setGroup] = useState<string>("coil"), [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), hits = STOCK.map((g) => ({ ...g, items: (g.items as readonly string[]).filter((i) => (words.length ? words.every((w) => `${i} ${g.name}`.toLowerCase().includes(w)) : g.id === group)) })).filter((g) => g.items.length);
  const edit = (id: number, to: Partial<Item>) => setList((l) => l.map((i) => (i.id === id ? { ...i, ...to } : i)));
  const letter = `Hello Hotfrost,\n\nCould you give me a price and tell me if these are on the shelf?\n\n${list.map((i) => `- ${i.n} x ${i.name}${i.note ? `, ${i.note}` : ""}`).join("\n")}\n\nCollecting from: Surbiton / Edinburgh / please deliver\n\nName:\nCompany:\nPhone:`;
  return (
    <div className="shop">
      <div className="find">
        <label className="search"><MagnifyingGlass weight="bold" size={22} /><span className="sr-only">Search all parts</span><input type="search" value={q} placeholder="Search: solenoid, vacuum, fan motor" onChange={(e) => setQ(e.target.value)} /></label>
        <div className="loop" role="group" aria-label="Where in the machine?">
          {STOCK.map((g) => <button key={g.id} type="button" aria-pressed={!words.length && g.id === group} onClick={() => { setQ(""); setGroup(g.id); }}><b>{g.step}</b><span>{g.name}</span></button>)}
        </div>
        <div aria-live="polite">
          {hits.map((g) => (
            <div key={g.id} className="rack">
              <h3>{g.name}</h3>
              <ul>{g.items.map((i) => { const on = list.some((x) => x.name === i); return <li key={i}><button type="button" aria-pressed={on} onClick={() => (on ? setList((l) => l.filter((x) => x.name !== i)) : add(i))}><span>{i}</span>{on ? <X weight="bold" size={18} /> : <Plus weight="bold" size={18} />}</button></li>; })}</ul>
            </div>
          ))}
          {!hits.length && <p className="none">Nothing on the list is called “{q}”. There may still be one on the shelf, so ask: <a href="mailto:sales@hotfrost.co.uk">sales@hotfrost.co.uk</a></p>}
        </div>
      </div>
      <form className="list" onSubmit={(e) => { e.preventDefault(); location.href = `mailto:sales@hotfrost.co.uk?subject=${encodeURIComponent("Parts list")}&body=${encodeURIComponent(letter)}`; }}>
        <h3>Your list</h3>
        {list.length ? <ul>{list.map((i) => (
          <li key={i.id}><b>{i.name}</b>
            <label>Model, size or make<input value={i.note} onChange={(e) => edit(i.id, { note: e.target.value })} /></label>
            <label>How many<input type="number" inputMode="numeric" min={1} value={i.n || ""} onChange={(e) => edit(i.id, { n: Math.max(0, Math.round(Number(e.target.value))) })} /></label>
            <button type="button" className="off" aria-label={`Take ${i.name} off the list`} onClick={() => setList((l) => l.filter((x) => x.id !== i.id))}><X weight="bold" size={18} /></button></li>
        ))}</ul> : <p>Empty so far. Press a part to put it here.</p>}
        <button type="submit" className="btn" disabled={!list.length}>Ask for a price <EnvelopeSimple weight="bold" size={20} /></button>
        <p className="small">This opens your own email app with the list written out. Nothing is sent until you press send.</p>
      </form>
    </div>
  );
}

const Read = ({ of }: { of: readonly string[] }) => <p className="read">{of.map((r) => <b key={r}>{r}</b>)}</p>;

export default function Page() {
  const [ready, setReady] = useState(false), [list, setList] = useState<Item[]>([]), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  const add: Add = (name, note = "") => setList((l) => (l.some((i) => i.name === name && i.note === note) ? l : [...l, { id: Date.now() + Math.random(), name, note, n: 1 }]));
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Hotfrost</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="tel:+442083997151" aria-label="Call Surbiton, 020 8399 7151"><Phone weight="bold" size={20} /> <span>020 8399 7151</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="veil" aria-hidden="true" />
            <div className="words">
              <h1><span>Every part</span> <span>of the cold</span></h1>
              <p className="lead">Refrigeration, air conditioning and heating parts for the trade. Branches in Surbiton and Edinburgh, a company since 1965.</p>
              <p className="acts"><a className="btn" href="#parts">Find a part <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#pressure">Check a pressure</a></p>
              {mode === "3d" && <p className="hint">Scroll, and follow the gas through the pipe.</p>}
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {ways.map((w, i) => <div key={w.say} className="sign" data-at={i + 1}><h2>{w.say}</h2><p>{w.text}</p><Read of={w.read} /></div>)}
                <div className="sign" data-at="5"><h2>And round it goes again</h2><p>Hotfrost keeps parts for every step. Which one gave up?</p><a className="btn" href="#parts">Find a part <ArrowRight weight="bold" size={20} /></a></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="How the cold is made">
            {ways.map((w) => <figure key={w.pic}><img src={`/flat/${w.pic}.webp`} width={1280} height={720} loading="lazy" alt={w.alt} /><figcaption><h2>{w.say}</h2><p>{w.text}</p><Read of={w.read} /></figcaption></figure>)}
          </section>
        )}

        <section id="parts" className="part">
          <div className="head"><h2>What gave up?</h2><p>Pick the place in the machine, or search. Press a part and it goes on your list, ready to send to the counter.</p></div>
          <Parts list={list} setList={setList} add={add} />
        </section>

        <section id="pressure" className="part ice">
          <div className="head"><h2>What should the gauge say?</h2><p>Choose the refrigerant and move the temperature. The needle shows the pressure you should see.</p></div>
          <Pressure add={add} />
        </section>

        <section id="branches" className="part visit">
          <div className="head"><h2>Two counters</h2><p>Collect it yourself, or ask for next day delivery on most stock. They also run regular rounds with their own vans.</p></div>
          <div className="counters">
            {branches.map((b) => (
              <address key={b.town}>
                <h3>{b.town}</h3><p>{b.lines.map((l) => <span key={l}>{l}</span>)}</p>
                <p><a className="tel" href={`tel:${b.to}`}>{b.tel}</a></p>
                <p><a className="btn ghost" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hotfrost, ${b.lines.join(", ")}`)}`}>Directions <MapPin weight="bold" size={20} /></a></p>
              </address>
            ))}
          </div>
          <p>Sales: <a href="mailto:sales@hotfrost.co.uk">sales@hotfrost.co.uk</a>. Everything else: <a href="mailto:info@hotfrost.co.uk">info@hotfrost.co.uk</a>. Ring first for opening hours.</p>
          <p className="small foot">An unofficial demo by Kitebright Studio. Hotfrost Limited did not order or approve it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

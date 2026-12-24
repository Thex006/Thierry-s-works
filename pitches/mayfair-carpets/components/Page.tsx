"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { best, lay, ranges, type Use } from "@/lib/rugs";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "info@mayfaircarpetgallery.co.uk";
const links = [["#collection", "Collection"], ["#size", "Find your size"], ["#visit", "Visit"]] as const;
const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
const uses: Record<Use, { name: string; ask: string; w: number; l: number; min: number; max: number; why: string }> = {
  living: { name: "Living room", ask: "Your room", w: 400, l: 520, min: 150, max: 900, why: "At least 30 cm of floor stays in view on every side." },
  dining: { name: "Dining table", ask: "Your table", w: 95, l: 200, min: 60, max: 400, why: "60 cm past the table on every side, so chairs stay on the carpet when pulled out." },
  hall: { name: "Hallway", ask: "Your hallway", w: 120, l: 450, min: 80, max: 1000, why: "A runner with 10 cm of floor on either side." },
};

function Finder() {
  const [use, setUse] = useState<Use>("living"), [dim, setDim] = useState<Record<Use, [number, number]>>({ living: [400, 520], dining: [95, 200], hall: [120, 450] });
  const u = uses[use], [w, l] = dim[use], rug = best(use, w, l), long = Math.max(w, l), short = Math.min(w, l);
  const frame = use === "dining" && rug ? [rug[1] + 80, rug[0] + 80] : [long, short], pad = Math.max(...frame) * 0.09, size = rug ? `${rug[0]} × ${rug[1]} cm` : "";
  const body = `Dear Mayfair Carpet Gallery,\n\nI am looking for a carpet.\n\n${u.ask}: ${w} × ${l} cm\nCarpet size: ${size || "made to measure"}\nStyle and colours I like: \n\nWhat do you have that would suit? \n\nName:\nPhone:`;
  const set = (i: number, v: string) => { const n: [number, number] = [...dim[use]]; n[i] = Math.min(u.max, Math.max(0, Math.round(Number(v)) || 0)); setDim({ ...dim, [use]: n }); };
  return (
    <div className="finder">
      <form onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${mail}?subject=${encodeURIComponent(`A carpet for my ${u.name.toLowerCase()}${size ? `, ${size}` : ""}`)}&body=${encodeURIComponent(body)}`; }}>
        <fieldset><legend>Where will it go?</legend>
          <div className="chips">{(Object.keys(uses) as Use[]).map((k) => <label key={k} className="chip"><input type="radio" name="use" className="sr-only" checked={k === use} onChange={() => setUse(k)} />{uses[k].name}</label>)}</div></fieldset>
        <fieldset><legend>{u.ask}, in centimetres</legend>
          <div className="dims">{["Width", "Length"].map((n, i) => <label key={n}>{n}<input type="number" inputMode="numeric" min={u.min} max={u.max} value={dim[use][i] || ""} onChange={(e) => set(i, e.target.value)} /></label>)}</div></fieldset>
        <div className="answer" aria-live="polite">
          <p className="big">{size || "Made to measure"}</p>
          <p>{rug ? u.why : "That is outside the usual sizes. Ask the gallery what they can find for you."}</p>
        </div>
        <button type="submit" className="btn">Ask for this size <EnvelopeSimple weight="bold" size={20} /></button>
        <p className="small">This opens your own email app with the letter written. Nothing is sent from this page.</p>
      </form>
      <svg className="plan" viewBox={`${-pad} ${-pad} ${frame[0] + 2 * pad} ${frame[1] + 2 * pad}`} role="img" aria-label={rug ? `Plan: a ${size} carpet with ${u.ask.toLowerCase()} of ${w} by ${l} cm` : "Plan of your room"}>
        <rect width={frame[0]} height={frame[1]} className="floor" strokeWidth={pad * 0.16} />
        {rug && (
          <g transform={`translate(${(frame[0] - rug[1]) / 2} ${(frame[1] - rug[0]) / 2})`}>
            <svg width={rug[1]} height={rug[0]} viewBox={`0 0 ${rug[1]} ${rug[0]}`}><image href="/pics/plan.webp" width={rug[1]} height={rug[0]} preserveAspectRatio="none" /></svg>
          </g>
        )}
        {use === "dining" && <rect x={(frame[0] - long) / 2} y={(frame[1] - short) / 2} width={long} height={short} rx={6} className="wood" strokeWidth={pad * 0.1} />}
        <text x={frame[0] / 2} y={-pad * 0.32} fontSize={pad * 0.52} textAnchor="middle">{use === "dining" ? `Table ${long} × ${short} cm` : `${long} cm`}</text>
        {use !== "dining" && <text transform={`translate(${-pad * 0.32} ${frame[1] / 2}) rotate(-90)`} fontSize={pad * 0.52} textAnchor="middle">{short} cm</text>}
      </svg>
    </div>
  );
}

export default function Page() {
  const [rug, setRug] = useState(0), [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Mayfair Carpet Gallery</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="tel:+442075844442" aria-label="Call 020 7584 4442"><Phone weight="bold" size={20} /> <span>020 7584 4442</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene rug={rug} onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="glow" aria-hidden />
            <div className="words">
              <h1>Fine carpets, tied by hand</h1>
              <p className="lead">Persian, Caucasian and Turkish carpets, new and antique, on Beauchamp Place in Knightsbridge.</p>
              <p className="acts"><a className="btn" href="#collection">See the collection <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#visit">Visit the gallery</a></p>
              {mode === "3d" && <p className="hint">Scroll to unroll it.</p>}
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="sign" data-at="1"><h2>Every knot is tied by hand</h2><p>You are down in the pile. Each tuft around you is one knot of wool.</p></div>
                <div className="sign" data-at="2"><h2>A garden you can walk on</h2><p>Persian weavers drew the water from above and the flowers from the side. Here they stand up again.</p></div>
                <div className="sign" data-at="3"><h2>From Knightsbridge to your home</h2><p>One pattern, thousands of miles, and a last short flight.</p></div>
                <div className="sign" data-at="4">
                  <h2>And now it is in your room</h2>
                  <div className="pick" role="group" aria-label="Choose a carpet">{lay.map(([id, name], i) => <button key={id} type="button" aria-pressed={i === rug} onClick={() => setRug(i)}><img src={`/pics/${id}-s.webp`} alt="" width={96} height={96} />{name}</button>)}</div>
                  <a href="#size">Which size do I need?</a>
                </div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="How a carpet is made">
            <figure><img src="/flat/knots.webp" width={1280} height={720} loading="lazy" alt="Close up of the woollen pile, one tuft for every knot" /><figcaption><h2>Every knot is tied by hand</h2><p>Each tuft you see is one knot of wool.</p></figcaption></figure>
            <figure><img src="/flat/garden.webp" width={1280} height={720} loading="lazy" alt="Woollen flowers standing up from the carpet beside a stream" /><figcaption><h2>A garden you can walk on</h2><p>Persian weavers drew the water from above and the flowers from the side.</p></figcaption></figure>
            <figure><img src="/flat/flight.webp" width={1280} height={720} loading="lazy" alt="The carpet flying over Tower Bridge at dusk" /><figcaption><h2>From Knightsbridge to your home</h2><p>One pattern, thousands of miles, and a last short flight.</p></figcaption></figure>
          </section>
        )}

        <section id="collection" className="part">
          <div className="head"><h2>The collection</h2><p>From an £80 rug to a £65,000 antique Ispahan. Prices are from the gallery’s own website.</p></div>
          <ul className="stack">
            {ranges.map((r) => (
              <li key={r.name}>
                <img src={`/pics/${r.pic}-b.webp`} alt="" width={1400} height={420} loading="lazy" />
                <div><h3>{r.name}</h3><p>{r.text}</p></div>
                <p className="price"><span>{pounds(r.from)} to {pounds(r.to)}</span><a href={`mailto:${mail}?subject=${encodeURIComponent(`${r.name} carpets`)}`}>Ask about these</a></p>
              </li>
            ))}
          </ul>
          <p className="small">The pictures are museum carpets of the same kinds, until the gallery’s own photos go in.</p>
        </section>

        <section id="size" className="part night">
          <div className="head"><h2>Which size do you need?</h2><p>Give us the room, and we will show you the carpet that fits.</p></div>
          <Finder />
        </section>

        <section id="visit" className="part visit">
          <div className="head"><h2>See them, and feel them</h2><p>Colour changes with the light and with the way the pile lies, so a carpet is best chosen by hand. Call before you come, and ask them to look out the sizes you need.</p></div>
          <div className="shops">
            <address><h3>Mayfair Carpet Gallery</h3><p>25 Beauchamp Place<br />London SW3 1NH</p><p><a href="tel:+442075844442">020 7584 4442</a><a href={`mailto:${mail}`}>{mail}</a></p><p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=25%20Beauchamp%20Place%2C%20London%20SW3%201NH">Directions <MapPin weight="bold" size={20} /></a></p></address>
            <address><h3>Belgrave Carpet Gallery</h3><p>91 Knightsbridge<br />London SW1X 7RB</p><p><a href="tel:+442072352541">020 7235 2541</a></p><p><a className="btn ghost" href="https://www.google.com/maps/search/?api=1&query=91%20Knightsbridge%2C%20London%20SW1X%207RB">Directions <MapPin weight="bold" size={20} /></a></p></address>
          </div>
          <p className="small foot">Unofficial demo by Kitebright Studio. Mayfair Carpet Gallery did not order or approve it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

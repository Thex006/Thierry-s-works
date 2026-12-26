"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { now, STORES } from "@/lib/stores";
import Cook from "./Cook";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TRADE = "020 3522 2853", ring = (n: string) => `tel:${n.replace(/ /g, "")}`;
const SHELVES = [
  ["Rice", "Basmati, long grain, sella, broken, glutinous, jasmine and kalizira, from 500 g to 40 kg"],
  ["Daal", "Red lentils, moong, chana, toor, urid and chickpeas, up to 25 kg bags"],
  ["Spices", "Holdi, jeera, chilli, coriander, garam masala, panch puren and tandoori masala, from 100 g to 5 kg"],
  ["Flour", "Chapatti, naan, gram, rice, corn and self raising"],
  ["Oil and ghee", "Sunflower, mustard, corn and olive oil, butter ghee and vegetable ghee"],
  ["Halal butcher", "Fresh meat and chicken, and fresh fish at the same counter"],
  ["Fruit and veg", "Brought in daily, from here, from Bangladesh and from Europe"],
  ["Everything else", "Frozen food, prawns, pickles, pastes, tins, drinks, dairy, bakery, packaging and cleaning"],
];

function Store({ s }: { s: (typeof STORES)[number] }) {
  const [state, setState] = useState<ReturnType<typeof now>>();
  useEffect(() => { const f = () => setState(now(s.hours)); f(); const t = setInterval(f, 60000); return () => clearInterval(t); }, [s]);
  return (
    <article className="store">
      <p className="sign" data-open={state?.open}>{state?.text ?? "Open every day"}</p>
      <h3>{s.name}</h3>
      <p className="lead">{s.place}<br />London {s.code}</p>
      <dl>{s.text.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
      <p>{s.note}</p>
      <p className="acts"><a className="btn" href={ring(s.tel)}><Phone weight="fill" size={20} /> {s.tel}</a><a className="btn line" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Rahims ${s.place} ${s.code}`)}`}>Map <ArrowUpRight weight="bold" size={20} /></a></p>
      <p><a className="under" href={`mailto:${s.mail}`}>{s.mail}</a></p>
    </article>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Rahims</a>
        <nav aria-label="Main menu"><a href="#amounts">Amounts</a><a href="#shelves">Shelves</a><a href="#trade">Trade</a><a href="#stores">Stores</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={ring(TRADE)} aria-label={`Trade line, ring ${TRADE}`}><Phone weight="fill" size={20} /> <span>Trade {TRADE}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Open sacks of red lentils, rice and chickpeas in a warehouse, a wooden spoon full of lentils above them" />}
            </div>
            <div className="words">
              <h1>From a spoon <br />to a tonne</h1>
              <p className="lead">The UK&rsquo;s first Bangladeshi owned cash and carry. Rice, lentils, spices, halal meat and fish in Hackney Wick and Mile End, open every day.</p>
              <p className="acts"><a className="btn" href="#amounts">How much do I need?</a><a className="btn line" href="#stores">Find a store</a></p>
              <p className="demo tag">Unofficial demo website</p>
            </div>
            {mode === "2d" && <p className="scale" aria-hidden><b>0.015</b><span>kg</span></p>}
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>Any size you like</h2><dl><div><dt>Basmati rice</dt><dd>1 to 40 kg</dd></div><div><dt>Red lentils</dt><dd>500 g to 20 kg</dd></div><div><dt>Chapatti flour</dt><dd>1.5 to 25 kg</dd></div><div><dt>Holdi, jeera, chilli</dt><dd>100 g to 5 kg</dd></div></dl></div>
                <div className="say" data-at="2"><h2>Daal for ten</h2><p>600 g of red lentils, holdi, jeera, chilli and fresh coriander. That&rsquo;s one pot.</p></div>
                <div className="say" data-at="3"><h2>Dinner for 400</h2><p>54 kg of rice and lentils. Rahims supplies caterers and restaurants around the country.</p></div>
                <div className="say end" data-at="4"><h2>And by the tonne</h2><p>One phone call opens your trade account.</p><p className="acts"><a className="btn" href={ring(TRADE)}><Phone weight="fill" size={20} /> {TRADE}</a><a className="btn line" href="#amounts">Work out my amounts</a></p></div>
                <p className="scale" aria-hidden><b>0.015</b><span>kg</span></p>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="From a spoon to a tonne">
            <figure><img src="/flat/pot.webp" width={1200} height={900} loading="lazy" alt="A brass pot of golden daal with chillies and coriander" /><figcaption><h2>Daal for ten</h2><p>600 g of red lentils. That&rsquo;s one pot.</p></figcaption><p className="scale" aria-hidden><b>0.600</b><span>kg</span></p></figure>
            <figure><img src="/flat/pallet.webp" width={1200} height={900} loading="lazy" alt="Fifty sacks of rice and lentils on a pallet" /><figcaption><h2>And by the tonne</h2><p>One phone call opens your trade account.</p></figcaption><p className="scale" aria-hidden><b>1,000</b><span>kg</span></p></figure>
            <figure className="wide"><img src="/flat/feast.webp" width={1600} height={900} loading="lazy" alt="Long tables in a hall, laid with 400 plates of rice and daal" /><figcaption><h2>Dinner for 400</h2><p>54 kg of rice and lentils.</p></figcaption><p className="scale" aria-hidden><b>54.000</b><span>kg</span></p></figure>
          </section>
        )}

        <Cook />

        <section id="shelves" className="part shelves">
          <h2>On the shelves</h2>
          <dl>{SHELVES.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </section>

        <section id="trade" className="part trade">
          <h2>Over 500 shops and caterers buy here</h2>
          <div className="two"><p className="lead">Restaurants, takeaways and corner shops across the UK get their stock from Rahims, at trade prices. We import every day and check every delivery.</p><div><p className="lead">Ring us and your account is ready in no time.</p><p className="acts"><a className="btn" href={ring(TRADE)}><Phone weight="fill" size={20} /> {TRADE}</a></p></div></div>
        </section>

        <section id="stores" className="part stores">
          <h2>Two stores, open every day</h2>
          <div className="pair">{STORES.map((s) => <Store key={s.name} s={s} />)}</div>
          <p className="lead since">The Rahim brothers opened their first shop in East London in the 1980s, because they missed the food they grew up with. The third generation of the family is here today.</p>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Rahims did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

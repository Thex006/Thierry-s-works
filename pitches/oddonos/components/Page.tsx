"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { box, css, dark, flavour } from "@/lib/cake";
import { ModeSwitch, useMode } from "@/lib/mode";
import { SHOPS, now } from "@/lib/shops";
import { Order, Pick, Words } from "./Order";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+443338000480", NUM = "0333 8000 480", MAIL = "info@oddonos.com";
const IDEAS = ["Happy birthday Nonna", "Life's too short", "Well done Leo", "Ti amo", "Forty, really?"];
const BANDS: [string, string][] = [["pistachio", "Nuts from Sicily. Two stars gold, Great Taste Awards 2009"], ["hazelnut", "Nuts from Piedmont. Three stars gold, Great Taste Awards 2008"], ["chocolate", "One of the best sellers"], ["bacio", "Milky chocolate and hazelnut"], ["vanilla", "Pods from Madagascar"], ["mango", "A sorbet, so no milk in it"], ["strawberry", "0% fat, like all the sorbets"]];

export default function Page() {
  const [ready, setReady] = useState(false), [open, setOpen] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  useEffect(() => { setOpen(now()); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; let i = 0; const t = setInterval(() => { if (!document.hidden) box.hint(IDEAS[++i % IDEAS.length]); }, 5000); return () => clearInterval(t); }, []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Oddono&rsquo;s</a>
        <nav aria-label="Main menu"><a href="#cake">Cakes</a><a href="#flavours">Flavours</a><a href="#shops">Shops</a><a href="#contact">Contact</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Twelve pans of gelato in the counter, with pistachio, strawberry and chocolate in front" />}
            </div>
            <div className="words">
              <h1 className="melt">Life&rsquo;s too short to eat bad ice cream</h1>
              <p className="lead">Natural Italian gelato, made from scratch every day. Six shops in London.</p>
              <p className="acts"><a className="btn" href="#cake">Order a cake</a><a className="btn line" href="#shops">Find a shop</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>Over 130 flavours so far</h2><p>Basil, honey, chilli, and chocolate with cognac among them.</p></div>
                <div className="say" data-at="2"><h2>The green comes from the nuts</h2><p>No colouring and no preservatives. Pistachios from Sicily, hazelnuts from Piedmont, vanilla pods from Madagascar.</p></div>
                <div className="say" data-at="3"><h2>From scratch, every day</h2><p>Christian Oddono&rsquo;s grandmother made gelato in Italy. In 2004 they brought it to Bute Street.</p></div>
                <div className="say" data-at="4"><h2>Two flavours in one cake</h2></div>
                <div className="say end" data-at="5"><h2>What should yours say?</h2><Words label="Write on the cake" /><Pick some={6} /><p className="acts"><a className="btn" href="#cake">Order this cake</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="How it is made">
            <figure><img src="/flat/green.webp" width={1200} height={900} loading="lazy" alt="Pistachios falling into milk, which turns green around them" /><figcaption><h2>The green comes from the nuts</h2><p>No colouring and no preservatives.</p></figcaption></figure>
            <figure><img src="/flat/fold.webp" width={1200} height={900} loading="lazy" alt="A spatula folding pistachio gelato into waves" /><figcaption><h2>From scratch, every day</h2></figcaption></figure>
            <figure className="wide"><img src="/flat/slice.webp" width={1600} height={900} loading="lazy" alt="An ice cream cake with a slice pulled out, showing sponge, chocolate and pistachio" /><figcaption><h2>Two flavours in one cake</h2></figcaption></figure>
          </section>
        )}

        <Order mail={MAIL} />

        <section id="flavours" className="bands" aria-label="Flavours">
          {BANDS.map(([id, note]) => <div key={id} className="band" style={{ background: css(id), color: dark(id) ? "#fff" : "#101010" }}><h2 className="melt-hover">{flavour(id).name.replace(" sorbet", "")}</h2><p>{note}</p></div>)}
          <p className="band odd lead">Can&rsquo;t have dairy? There are sorbets and a soya gelato too.</p>
        </section>

        <section id="shops" className="part shops">
          <div className="head"><h2>Six shops in London</h2><p className="lead" aria-live="polite">{open}</p></div>
          <ul>{SHOPS.map((s) => <li key={s.name}><a href={s.map}><h3>{s.name}</h3><p>{s.road}<br />{s.code}</p><ArrowUpRight weight="bold" size={30} aria-hidden /></a></li>)}</ul>
          <p>Monday to Thursday 12 to 10pm, Friday 12 to 11pm, Saturday 11am to 11pm, Sunday 11am to 10pm.</p>
        </section>

        <section id="contact" className="part contact">
          <h2>&ldquo;Make sure you get a scoop&rdquo;</h2>
          <p className="lead">That was Gordon Ramsay. The Independent called it the best ice cream parlour in the UK in 2007.</p>
          <div className="two"><div><h3>Restaurants and weddings</h3><p>We supply restaurants, hotels and delis across the UK, and hire out ice cream carts and cabinets for parties.</p></div>
            <div><h3>Talk to us</h3><p className="acts"><a className="btn" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a></p><p>Oddono&rsquo;s Gelati Italiani Ltd, Unit 9, Nelson Trade Park, The Path, London SW19 3BL</p></div></div>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Oddono&rsquo;s did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

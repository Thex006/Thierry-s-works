"use client";

import { ArrowRight, MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { HOURS, MAIL, MAP, SHOPS } from "@/lib/shop";
import { Shop } from "./Shop";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const links = [["#box", "Fill a box"], ["#wholesale", "Wholesale"], ["#shops", "Shops"]] as const;
const clock = (h: number) => `${h > 12 ? h - 12 : h}${h >= 12 ? "pm" : "am"}`;

/** Says whether Upper Street is open at this moment, by London time. */
function Now() {
  const [say, setSay] = useState("");
  useEffect(() => {
    const tell = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value])), d = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday), h = +p.hour + +p.minute / 60, [a, b] = HOURS[d], next = HOURS[(d + 1) % 7]; setSay(["25/12", "26/12", "1/1", "01/01"].includes(`${p.day}/${p.month}`) ? "Holiday today, please ring first" : h < a ? `Opens today at ${clock(a)}` : h < b ? `Open now, until ${clock(b)}` : `Closed now, opens tomorrow at ${clock(next[0])}`); };
    tell(); const t = setInterval(tell, 60000); return () => clearInterval(t);
  }, []);
  return <p className="now">{say || "Open seven days a week"}</p>;
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Belle Époque</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={SHOPS[0].tel} aria-label={`Ring Upper Street: ${SHOPS[0].phone}`}><Phone weight="fill" size={20} /> <span>{SHOPS[0].phone}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>The French bakery of north London</h1>
              <p className="lead">Croissants, breads, tarts and cakes from our own kitchen, since 2002.</p>
              <p className="acts"><a className="btn" href="#box"><span>Fill a box</span> <ArrowRight weight="bold" size={20} /></a><a className="btn pale" href="#shops"><span>Find a shop</span></a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Scroll to tear it open</p>
                <div className="say" data-at="1"><h2>Butter makes steam. Steam makes room.</h2></div>
                <div className="say top" data-at="2"><h2>Layers of butter: <b data-count>27</b></h2><p>Four in the morning, and time runs backwards.</p></div>
                <div className="say" data-at="3"><h2>Before that, it was wheat</h2><p>Our flour comes from the Grands Moulins de Paris.</p></div>
                <div className="say end" data-at="4"><h2>Breakfast is ready</h2><p>What shall we put in your box?</p><p className="acts"><a className="btn" href="#box"><span>Fill a box</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="How a croissant is made, backwards">
            <figure><img src="/flat/dough.webp" width={1200} height={900} loading="lazy" alt="Folded croissant dough on a wooden bench, thin lines of butter along its edge" /><figcaption><h2>Layers of butter: 27</h2><p>Rolled out and folded in three, three times.</p></figcaption></figure>
            <figure><img src="/flat/open.webp" width={1200} height={900} loading="lazy" alt="A torn croissant with its honeycomb inside" /><figcaption><h2>Butter makes steam. Steam makes room.</h2></figcaption></figure>
            <figure><img src="/flat/wheat.webp" width={1600} height={800} loading="lazy" alt="A wheat field in front of a low sun" /><figcaption><h2>Before that, it was wheat</h2><p>Our flour comes from the Grands Moulins de Paris.</p></figcaption></figure>
          </section>
        )}

        <Shop />

        <section id="wholesale" className="part trade">
          <h2>We bake for cafés, hotels and Selfridges too</h2>
          <div><p className="lead">Our kitchen in Highbury makes fresh pastry and bread for other people&rsquo;s counters. Tell us what you sell and when you open.</p>
            <p className="acts"><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent("Wholesale")}&body=${encodeURIComponent("Hello,\n\nWe are a:\nWe would need, on a normal day:\nWe open at:\n\n")}`}><span>Ask about wholesale</span> <PaperPlaneTilt weight="fill" size={20} /></a></p></div>
        </section>

        <section id="shops" className="part visit">
          <h2>Come in, it smells good</h2>
          <div className="doors">
            <article><h3>Upper Street</h3><Now /><p>267 Upper Street,<br />Islington, N1 2UQ</p><dl><div><dt>Mon to Wed</dt><dd>8am to 6pm</dd></div><div><dt>Thu and Fri</dt><dd>8am to 7pm</dd></div><div><dt>Sat</dt><dd>9am to 7pm</dd></div><div><dt>Sun</dt><dd>9am to 6pm</dd></div></dl><p>Tables inside, and a garden at the back.</p><p className="acts"><a className="btn" href={MAP + encodeURIComponent(`Belle Epoque Patisserie, ${SHOPS[0].address}`)}><span>Directions</span> <MapPin weight="fill" size={20} /></a><a href={SHOPS[0].tel}>{SHOPS[0].phone}</a></p></article>
            <article><h3>Newington Green</h3><p className="now">Our first shop, since 2002</p><p>37 Newington Green,<br />N16 9PR</p><p>Please ring for today&rsquo;s hours.</p><p className="acts"><a className="btn" href={MAP + encodeURIComponent(`Belle Epoque Patisserie, ${SHOPS[1].address}`)}><span>Directions</span> <MapPin weight="fill" size={20} /></a><a href={SHOPS[1].tel}>{SHOPS[1].phone}</a></p></article>
            <article><h3>Selfridges</h3><p className="now">On Oxford Street</p><p>400 Oxford Street,<br />W1A 1AB</p><p>Open when the store is open.</p><p className="acts"><a className="btn" href={MAP + encodeURIComponent("Selfridges, 400 Oxford Street, London W1A 1AB")}><span>Directions</span> <MapPin weight="fill" size={20} /></a></p></article>
          </div>
          <p className="foot"><a href={`mailto:${MAIL}`}>{MAIL}</a><span className="small">Unofficial demo made by Kitebright Studio. Belle Epoque Patisserie did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

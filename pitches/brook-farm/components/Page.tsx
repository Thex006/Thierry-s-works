"use client";

import { ArrowRight, MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { Design } from "./Design";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+442088887447", MAIL = "info@brookfarmsausages.com", MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Brook Farm Sausages, 20 Brook Road, London N22 6TR");

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Brook Farm</a>
        <nav aria-label="Main menu"><a href="#design">Your sausage</a><a href="#cook">Recipes</a><a href="#contact">Contact</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label="Ring 020 8888 7447"><Phone weight="fill" size={20} /> <span>020 8888 7447</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Sausages browning in an iron pan" />}
            </div>
            <div className="words">
              <h1>London&rsquo;s finest sausages</h1>
              <p className="lead">More than 300 kinds, made by a family firm in Wood Green. If yours isn&rsquo;t one of them, we&rsquo;ll make it.</p>
              <p className="acts"><a className="btn" href="#design"><span>Design your sausage</span> <ArrowRight weight="bold" size={20} /></a><a className="btn pale" href="#contact"><span>Talk to us</span></a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Scroll to turn up the heat</p>
                <div className="say" data-at="1"><h2>Nearly done. Keep scrolling.</h2></div>
                <div className="say" data-at="2"><h2>Cut one open: <b data-recipe>Good old pork</b></h2><p>One of over 300 recipes.</p></div>
                <div className="say top" data-at="3"><h2>Hung up for all of London</h2><p>Pork and leek, lamb and mint, venison and cranberry. Take your pick.</p></div>
                <div className="say end" data-at="4"><h2>Any sausage you want</h2><p>Tell us what goes in. We design the recipe with you.</p><p className="acts"><a className="btn" href="#design"><span>Design your sausage</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="From the pan to the grill">
            <figure><img src="/flat/slice.webp" width={1200} height={900} loading="lazy" alt="A sausage cut open, with pieces of cranberry inside" /><figcaption><h2>Over 300 recipes</h2><p>Venison and cranberry, lamb and mint, beef with chilli and jalapeño.</p></figcaption></figure>
            <figure><img src="/flat/market.webp" width={1200} height={900} loading="lazy" alt="A string of sausages hung through a Victorian market hall" /><figcaption><h2>Hung up for all of London</h2></figcaption></figure>
            <figure className="wide"><img src="/flat/ring.webp" width={1600} height={900} loading="lazy" alt="A Cumberland ring on a hot grill" /><figcaption><h2>Any sausage you want</h2><p>Links or one long ring.</p></figcaption></figure>
          </section>
        )}

        <Design mail={MAIL} tel={TEL} />

        <section id="cook" className="part cook">
          <h2>What&rsquo;s for dinner?</h2>
          <div className="dishes">
            <article><img src="/flat/ring.webp" width={1600} height={900} loading="lazy" alt="A Cumberland ring on the grill" /><h3>Cumberland rings with chilli tomato jam</h3><p><b>Serves 4, about 45 minutes.</b> Tomatoes, ginger, garlic and red chillies boil down to a glossy jam. Rings under the grill, then into large rolls with crisp lettuce.</p></article>
            <article><img src="/flat/pan.webp" width={1200} height={900} loading="lazy" alt="Sausages in an iron pan" /><h3>Quick sausage cassoulet</h3><p><b>Serves 4, about 40 minutes.</b> Eight pork and leek sausages, smoked bacon, red wine, paprika and cannellini beans in one pan.</p></article>
            <article><img src="/flat/coil.webp" width={1200} height={900} loading="lazy" alt="A long sausage being laid into a ring" /><h3>Boerewors with bravas wedges</h3><p><b>Serves 4, about 50 minutes.</b> One long boerewors ring, potato wedges and a spicy tomato sauce.</p></article>
          </div>
          <p><a href="http://www.brookfarmsausages.com/recipes.html">Read the full recipes</a></p>
        </section>

        <section className="part firm">
          <div><p className="big">300+</p></div>
          <div><h2>One family, one long string</h2><p className="lead">Brook Farm has decades of experience and is still run by the family. The kitchen is SALSA approved, which stands for Safe and Local Supplier Approval.</p><p>Need a sausage nobody makes yet? Send us the idea, and we work out the recipe for you.</p></div>
        </section>

        <section id="contact" className="part come">
          <h2>Ring us, write to us, bring an appetite</h2>
          <div className="row">
            <div><address className="lead">Brook Farm Sausages Ltd<br />Unit 1 to 5, 20 Brook Road<br />London N22 6TR</address></div>
            <div><p className="acts"><a className="btn" href={TEL}><Phone weight="fill" size={20} /> <span>020 8888 7447</span></a><a className="btn" href={`mailto:${MAIL}`}><PaperPlaneTilt weight="fill" size={20} /> <span>Write to us</span></a><a className="btn" href={MAP}><MapPin weight="fill" size={20} /> <span>Directions</span></a></p><p>{MAIL}</p></div>
          </div>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Brook Farm Sausages did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

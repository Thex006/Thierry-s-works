"use client";

import { MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { Pins } from "./Pins";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+442079381161", NUM = "020 7938 1161", MAIL = "tailor@thimbletailoring.com", MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Thimble Tailoring, 24 Thackeray Street, London W8 5ET");

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Thimble</a>
        <nav aria-label="Main menu"><a href="#pins">Alterations</a><a href="#tailor">The tailor</a><a href="#contact">Visit</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn ink" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A grey herringbone jacket on a tailor's form, with a tear that shows its bright pink lining" />}
            </div>
            <div className="words">
              <h1>Torn, tight or too long?</h1>
              <p className="lead">Bring it to Thimble. Tailoring, alterations and repairs in Kensington.</p>
              <p className="acts"><a className="btn ink" href="#pins"><span>Pin what needs doing</span></a><a className="btn pale" href="#contact"><span>Find the shop</span></a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Scroll to mend it</p>
                <div className="say" data-at="1"><h2>Don&rsquo;t throw it out</h2><p>A tear looks like the end. It&rsquo;s eleven stitches.</p></div>
                <p className="count" aria-hidden><b data-stitch>0</b> of 11</p>
                <div className="say" data-at="2"><h2>Where was it?</h2><p>Good mending is the kind you can&rsquo;t find afterwards.</p></div>
                <div className="say top" data-at="3"><h2>New zips</h2><p>In jeans, dresses, skirts and leather jackets.</p></div>
                <div className="say top right" data-at="4"><h2>Hems, up or down</h2><p>Chalked while you&rsquo;re wearing them, cut and sewn here.</p></div>
                <div className="say end" data-at="5"><h2>24 Thackeray Street</h2><p>Monday to Friday 9am to 5:30pm, Saturday 9am to 4pm.</p><p className="acts"><a className="btn ink" href="#pins"><span>Pin what needs doing</span></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="How we mend">
            <figure><img src="/flat/needle.webp" width={1200} height={900} loading="lazy" alt="A needle with pink thread closing a tear in grey cloth" /><figcaption><h2>Don&rsquo;t throw it out</h2><p>A tear looks like the end. It&rsquo;s eleven stitches.</p></figcaption></figure>
            <figure><img src="/flat/zip.webp" width={1200} height={900} loading="lazy" alt="A brass zip closing in dark denim" /><figcaption><h2>New zips</h2><p>In jeans, dresses, skirts and leather jackets.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/hem.webp" width={1600} height={900} loading="lazy" alt="Shears cutting a trouser leg along a chalk line" /><figcaption><h2>Hems, up or down</h2><p>Chalked while you&rsquo;re wearing them, cut and sewn here.</p></figcaption></figure>
          </section>
        )}

        <Pins mail={MAIL} tel={TEL} num={NUM} />

        <section id="tailor" className="part tailor">
          <h2>Trained on Savile Row. Working in Kensington.</h2>
          <div className="cols">
            <p className="lead">Thimble has been a family business for more than 20 years, with a Savile Row trained tailor and seamstresses who know the fashion trade.</p>
            <ul><li>Suits and evening wear</li><li>Shirts, blouses and dresses</li><li>Jeans, skirts and trousers</li><li>Leather coats and jackets</li><li>Cushions and curtains</li><li>Pieces for fashion and photo shoots</li></ul>
          </div>
        </section>

        <section id="contact" className="part come">
          <div className="label">
            <h2>Thimble</h2>
            <address className="lead">24 Thackeray Street, Kensington, London W8&nbsp;5ET</address>
            <p>Monday to Friday 9am to 5:30pm<br />Saturday 9am to 4pm</p>
            <p className="acts"><a className="btn ink" href={TEL}><Phone weight="fill" size={20} /> <span>{NUM}</span></a><a className="btn plain" href={`mailto:${MAIL}`}><PaperPlaneTilt weight="fill" size={20} /> <span>Write to us</span></a><a className="btn plain" href={MAP}><MapPin weight="fill" size={20} /> <span>Directions</span></a></p>
            <p className="small">{MAIL}</p>
          </div>
        </section>
        <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Thimble did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
      </main>
    </>
  );
}

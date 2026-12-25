"use client";

import { ArrowUp, ArrowUpRight, MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { Gate } from "./Gate";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+442084610911", NUM = "020 8461 0911", MAIL = "leeclutchcentre@gmail.com", MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Lee Clutch Centre, 306 Sangley Road, London SE6 2JT");
const AHEAD = ["Lewisham", "Deptford", "Greenwich", "East London"], RIGHT = ["Woolwich", "Eltham", "Sidcup", "Bexleyheath", "Dartford"], LEFT = ["Forest Hill", "Dulwich", "Beckenham", "Bromley"];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Lee Clutch <span>Centre</span></a>
        <nav aria-label="Main menu"><a href="#gate">What&rsquo;s wrong?</a><a href="#promise">Warranty</a><a href="#area">Area</a><a href="#contact">Contact</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn yellow" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A clutch taken apart along its shaft: flywheel, disc, pressure plate and bearing" />}
            </div>
            <div className="words sign">
              <h1>New clutch, fitted in Catford</h1>
              <p className="lead">From £180, for almost any make, with 2 years or 24,000 miles of warranty.</p>
              <p className="acts"><a className="btn yellow" href="#gate"><span>What&rsquo;s wrong with it?</span></a><a className="btn line" href={TEL}><Phone weight="fill" size={20} /> <span>Ring us</span></a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint sign">Scroll to put your foot down</p>
                <div className="say sign top" data-at="1"><h2>This is what&rsquo;s under your left foot</h2></div>
                <div className="say sign" data-at="2"><h2>Slipping</h2><p>Worn plates rub instead of gripping. That&rsquo;s the smell.</p></div>
                <div className="say sign" data-at="3"><h2>Gripping</h2><p>New lining, one clean bite, and the engine turns the wheels again.</p></div>
                <div className="say sign top" data-at="4"><h2><b className="route" data-gear>1st</b> We do gearboxes too</h2></div>
                <div className="say sign end" data-at="5"><h2>Turn in at number 306</h2><p>Sangley Road, Catford. Monday to Friday, 8am to 5:30pm.</p><p className="acts"><a className="btn yellow" href="#gate"><span>What&rsquo;s wrong with it?</span></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="From the clutch to the road">
            <figure><img src="/flat/slip.webp" width={1200} height={900} loading="lazy" alt="Two clutch plates rubbing until they glow" /><figcaption className="sign"><h2>Slipping</h2><p>Worn plates rub instead of gripping. That&rsquo;s the smell.</p></figcaption></figure>
            <figure><img src="/flat/gears.webp" width={1200} height={900} loading="lazy" alt="Gears turning in oil" /><figcaption className="sign"><h2>We do gearboxes too</h2></figcaption></figure>
            <figure className="wide"><img src="/flat/plate.webp" width={1600} height={900} loading="lazy" alt="The name plate of Sangley Road on a brick wall" /><figcaption className="sign"><h2>Turn in at number 306</h2><p>Monday to Friday, 8am to 5:30pm.</p></figcaption></figure>
          </section>
        )}

        <Gate mail={MAIL} tel={TEL} />

        <section id="promise" className="part road">
          <h2 className="paint"><span>2 years</span><span className="or">or</span><span>24,000 miles</span></h2>
          <div className="notes"><p className="lead">Every clutch we fit comes with that warranty.</p><p>Changing a clutch means taking engine and gearbox parts off, so only qualified technicians do it here. We&rsquo;ve fitted thousands.</p></div>
        </section>

        <section id="area" className="part area">
          <h2>All roads lead to Catford</h2>
          <div className="gantry">
            <div className="sign"><ArrowUp weight="bold" size={74} aria-hidden className="to left" /><ul>{LEFT.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div className="sign"><ArrowUp weight="bold" size={74} aria-hidden /><ul>{AHEAD.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div className="sign"><ArrowUpRight weight="bold" size={74} aria-hidden /><ul>{RIGHT.map((t) => <li key={t}>{t}</li>)}</ul></div>
          </div>
          <p>We fit clutches for drivers from all over South East London.</p>
        </section>

        <section id="contact" className="part come">
          <div className="sign wide">
            <h2>Lee Clutch Centre <b className="route">SE6</b></h2>
            <div className="row">
              <address className="lead">306 Sangley Road<br />Catford, London SE6 2JT<br />Monday to Friday, 8am to 5:30pm</address>
              <div><p className="acts"><a className="btn yellow" href={TEL}><Phone weight="fill" size={20} /> <span>{NUM}</span></a><a className="btn line" href={`mailto:${MAIL}`}><PaperPlaneTilt weight="fill" size={20} /> <span>Write to us</span></a><a className="btn line" href={MAP}><MapPin weight="fill" size={20} /> <span>Directions</span></a></p><p>{MAIL}</p></div>
            </div>
          </div>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Lee Clutch Centre did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

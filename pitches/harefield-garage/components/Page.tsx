"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { Due } from "./Due";
import { Job } from "./Job";
import { Plate, Swatches } from "./Wish";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+441895822252", NUM = "01895 822252", MAIL = "info@harefieldgarage.co.uk";

export default function Page() {
  const [ready, setReady] = useState(false), [due, setDue] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Harefield Garage</a>
        <nav aria-label="Main menu"><a href="#mot">MOT</a><a href="#book">Repairs</a><a href="#people">About us</a><a href="#find">Find us</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="An open top sports car in fresh orange paint on a country road" />}
            </div>
            <div className="words">
              <h1>Good as new</h1>
              <p className="lead">MOTs, servicing, repairs and paint at Harefield&rsquo;s own family garage, opposite the Common since the 1960s.</p>
              <p className="acts"><a className="btn" href="#book">Book your car in</a><a className="btn line" href="#mot">When&rsquo;s my MOT due?</a></p>
              <p className="demo tape">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>We look where you can&rsquo;t</h2><p>MOTs are done here, in our own testing station. Brakes, exhaust, suspension and tyres too.</p></div>
                <div className="say" data-at="2"><h2>Rust out, paint on</h2><p>The body shop is here as well. Which colour would you have?</p><Swatches name="film" /></div>
                <div className="say end" data-at="4"><h2>And home again</h2><p>If you live nearby we collect your car for free. Put your plate on this one.</p><Plate label="Your number plate" /><p className="acts"><a className="btn" href="#book">Book your car in</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="What we do">
            <figure><img src="/flat/rust.webp" width={1200} height={900} loading="lazy" alt="A rusty sports car in an old garage" /><figcaption><h2>In it comes</h2><p>If you live nearby we collect your car for free.</p></figcaption></figure>
            <figure><img src="/flat/below.webp" width={1200} height={900} loading="lazy" alt="The car from below, seen from the inspection pit" /><figcaption><h2>We look where you can&rsquo;t</h2><p>MOTs are done here, in our own testing station.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/paint.webp" width={1600} height={900} loading="lazy" alt="The car half in grey primer and half in fresh orange paint" /><figcaption><h2>Rust out, paint on</h2><p>The body shop is here as well.</p></figcaption></figure>
          </section>
        )}

        <Due onDue={setDue} />
        <Job mail={MAIL} tel={TEL} num={NUM} due={due} />

        <section className="off" aria-label="Discounts">
          <h2>Money off for</h2>
          <ul><li>hospital staff</li><li>local schools</li><li>the British Legion</li><li>senior citizens</li></ul>
        </section>

        <section id="people" className="part people">
          <h2>Some of us were born here</h2>
          <div className="two"><p className="lead">We&rsquo;re a family business. Almost everyone who works here lives in the village, and some of us have been in the trade for over 30 years.</p><p className="lead">Pupils from local schools come to us to learn the trade. Many customers have been coming for years. If you&rsquo;re new, you&rsquo;re just as welcome.</p></div>
        </section>

        <section id="find" className="part find">
          <h2>Opposite the Common</h2>
          <div className="two">
            <div><p className="lead">Breakspear Road North, Harefield UB9 6NF<br />Next to the Malt House Chemist</p><p className="acts"><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Harefield+Garage+Breakspear+Road+North+UB9+6NF">Open the map <ArrowUpRight weight="bold" size={20} /></a></p></div>
            <div><p className="lead">Monday to Saturday, 9am to 6pm</p><p className="acts"><a className="btn line" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a><a className="btn line" href={`mailto:${MAIL}`}>Email us</a></p></div>
          </div>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Harefield Garage did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

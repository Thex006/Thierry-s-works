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
const TEL = "tel:+442079460142", NUM = "020 7946 0142", MAIL = "hello@ashcomberow.example";

export default function Page() {
  const [ready, setReady] = useState(false), [due, setDue] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Ashcombe Row Garage</a>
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
              <p className="lead">MOTs, servicing, repairs and paint, all under one roof at your local family garage.</p>
              <p className="acts"><a className="btn" href="#book">Book your car in</a><a className="btn line" href="#mot">When&rsquo;s my MOT due?</a></p>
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
          <ul><li>hospital staff</li><li>local schools</li><li>armed forces</li><li>senior citizens</li></ul>
        </section>

        <section id="people" className="part people">
          <h2>The people who fix your car</h2>
          <div className="two"><p className="lead">We&rsquo;re a family business. You speak to the person who works on your car, not to a call centre.</p><p className="lead">We show you what&rsquo;s worn before we replace it, and we ring you with the price before we start.</p></div>
        </section>

        <section id="find" className="part find">
          <h2>Come and find us</h2>
          <div className="two">
            <div><p className="lead">12 Ashcombe Row<br />Your town, AB1 2CD</p><p className="acts"><a className="btn" href="https://www.google.com/maps">Open the map <ArrowUpRight weight="bold" size={20} /></a></p></div>
            <div><p className="lead">Monday to Saturday, 9am to 6pm</p><p className="acts"><a className="btn line" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a><a className="btn line" href={`mailto:${MAIL}`}>Email us</a></p></div>
          </div>
          <p className="foot"><span className="small">Example website by Kitebright Studio. Ashcombe Row Garage is a made-up business, so the address, phone number and email are not real. <a href="/credits/">Credits</a></span></p>
        </section>
      </main>
    </>
  );
}

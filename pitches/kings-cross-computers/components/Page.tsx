"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { MAIL, MAP, now, ring, TEL } from "@/lib/shop";
import { Fault, Listen } from "./Help";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const PRICES = [
  ["Virus removal", "£39.99", "£45 if they come to your home"],
  ["Data recovery", "from £39.99", "Free first quote, for any kind of drive"],
  ["Full backup", "£80 to £120", "For drives without a fault"],
  ["New laptop screen", "Ask", "12 month warranty on every panel"],
  ["More memory, bigger drive", "Ask", "Fitted while they have it open"],
  ["Refurbished laptops and PCs", "Ask", "They recycle your old one too"],
];
const ALSO = [
  ["At your home", "Same day if they can, within 48 hours if not. They come at the time you agree."],
  ["At your office", "Networks, servers, new computers and someone to ring when it all stops. Day and night call outs."],
  ["Lessons, one to one", "Someone patient beside you, on your own computer, at your speed."],
];

function Sign() {
  const [s, set] = useState<ReturnType<typeof now>>();
  useEffect(() => { const f = () => set(now()); f(); const t = setInterval(f, 30000); return () => clearInterval(t); }, []);
  return <p className="sign" data-open={s?.open}><i aria-hidden />{s?.text ?? "Open every day, 8.30 am to 10.30 pm"}</p>;
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">King&rsquo;s Cross <b>Computer Centre</b></a>
        <nav aria-label="Main menu"><a href="#fault">What&rsquo;s wrong?</a><a href="#listen">Listen</a><a href="#prices">Prices</a><a href="#visit">Visit</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={ring} aria-label={`Ring ${TEL}`}><Phone weight="fill" size={20} /> <span>{TEL}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A laptop with a smashed screen on a repair bench, tools and an open hard drive beside it" />}
            </div>
            <div className="words">
              <h1>Dropped it? Bring it in.</h1>
              <p className="lead">Laptop and PC repairs one minute from King&rsquo;s Cross station. Open every day until half past ten at night.</p>
              <p className="acts"><a className="btn" href="#fault">What&rsquo;s wrong with it?</a><a className="btn line" href="#visit">Find the shop</a></p>
              <p className="demo tag">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>New screen, same laptop</h2><p>Cracked, striped or dim. A brand new panel goes in, with a 12 month warranty.</p></div>
                <div className="say" data-at="2"><h2>Your files live in here</h2><p>Dead, wet, overheated or wiped by mistake. Recovery starts at £39.99, and the first quote is free.</p></div>
                <div className="say" data-at="3"><h2>Still there, in pieces</h2><p>A drive that won&rsquo;t start has rarely lost everything. The marks are still on the disc.</p></div>
                <div className="say" data-at="4"><h2>There it is</h2><p>Venice, three summers ago. You thought it was gone.</p></div>
                <div className="say end" data-at="5"><h2>All of it, back home</h2><p>319 to 321 Gray&rsquo;s Inn Road, open until 10.30 every night.</p><p className="acts"><a className="btn" href={ring}><Phone weight="fill" size={20} /> {TEL}</a><a className="btn line" href="#fault">What&rsquo;s wrong with it?</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="From a broken drive to your photos">
            <figure><img src="/flat/drive.webp" width={1200} height={900} loading="lazy" alt="An open hard drive, its silver disc and reading arm" /><figcaption><h2>Your files live in here</h2><p>Recovery starts at £39.99, and the first quote is free.</p></figcaption></figure>
            <figure><img src="/flat/bits.webp" width={1200} height={900} loading="lazy" alt="Thousands of small tiles putting a holiday photo back together" /><figcaption><h2>Still there, in pieces</h2><p>A drive that won&rsquo;t start has rarely lost everything.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/album.webp" width={1600} height={900} loading="lazy" alt="A repaired laptop on the bench with a holiday photo on its new screen" /><figcaption><h2>All of it, back home</h2><p>On a new screen, with a 12 month warranty.</p></figcaption></figure>
          </section>
        )}

        <Fault />
        <Listen />

        <section id="prices" className="part prices">
          <h2>What it costs</h2>
          <dl>{PRICES.map(([a, b, c]) => <div key={a}><dt>{a}</dt><dd><b>{b}</b><span>{c}</span></dd></div>)}</dl>
          <div className="also">{ALSO.map(([a, b]) => <div key={a}><h3>{a}</h3><p>{b}</p></div>)}</div>
        </section>

        <section id="visit" className="part visit">
          <div className="door">
            <h2>Open late, every single day</h2>
            <Sign />
            <p className="lead">King&rsquo;s Cross Computer Centre<br />319 to 321 Gray&rsquo;s Inn Road<br />London WC1X 8PX</p>
            <p>Come out of King&rsquo;s Cross tube, cross Euston Road, and you&rsquo;re there in about a minute. Bring the charger too.</p>
            <p className="acts"><a className="btn" href={ring}><Phone weight="fill" size={20} /> {TEL}</a><a className="btn line" href={MAP}>Map <ArrowUpRight weight="bold" size={20} /></a></p>
            <p><a className="under" href={`mailto:${MAIL}`}>{MAIL}</a></p>
          </div>
          <p className="clock" aria-label="8.30 am to 10.30 pm"><span>8:30</span><span>22:30</span></p>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. King&rsquo;s Cross Computer Centre did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

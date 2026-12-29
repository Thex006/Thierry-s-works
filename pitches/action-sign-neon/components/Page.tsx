"use client";

import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { BOX, mail, MAP, NUM, TEL } from "@/lib/house";
import { ModeSwitch, useMode } from "@/lib/mode";
import Write from "./Write";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const SAY = [
  ["tube", "You’re inside the sign", "A glass tube, a pinch of gas, a few thousand volts. Neon burns red. Argon with a drop of mercury burns blue.", "The inside of a glowing neon tube, red gas in bright bands"],
  ["bench", "One tube, bent by hand", "This word is fourteen feet of glass and fifteen bends. First we draw it, then we bend it right on the drawing.", "A glass tube being bent into the word open on a paper pattern, over a blue flame"],
  ["drive", "We make every sign on this road", "Neon, channel letters, monuments, light boxes, gas prices, cut metal. We design them, build them and put them up.", "A wet highway at night with lit signs on both sides"],
  ["beer", "One dead letter is a different sign", "We fix those, too.", "A bar at night. Its neon sign says old beer, because the C is dark"],
];
const ROAD = [
  ["channel", "Channel letters", "Each letter is its own metal box with light inside. The classic over a store front.", "Red lit letters over a bakery"],
  ["monument", "Monument signs", "Low, solid, right at the driveway. For banks, churches, schools and doctors.", "A lit dentist sign in a low brick frame"],
  ["pole", "Pole signs and light boxes", "High enough to see over the trucks.", "A yellow tire shop sign on a high pole"],
  ["price", "Electronic prices", "Change the number from inside. No ladder.", "A gas station sign with red and green numbers"],
  ["metal", "Flat cut metal letters", "Aluminum on brick or stone. Quiet by day, sharp at night.", "Metal letters spelling library on a stone wall"],
];
const SEEN = ["Yarnell’s Ice Cream", "Subway", "AutoZone", "Taco Bell", "TJ Maxx", "Midas", "Camping World", "Shelter Insurance", "Arkansas Federal Credit Union", "Little Rock Christian Academy", "Cabot Police", "19th Airlift Wing", "Sandy’s Cleaners", "Daiquiri Deck", "Moo Moo’s Yogurt Bar", "Yancey’s Wine & Spirits"];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><b>Action</b> <span>Sign &amp; Neon</span></a>
        <nav aria-label="Main menu"><a href="#signs">Signs</a><a href="#write">Write yours</a><a href="#fix">Repairs</a><a href="#shop">The shop</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A big roadside sign at dusk. It says Action in red neon, with a yellow arrow of light bulbs around it" />}
            </div>
            <div className="words">
              <h1>Nobody stops for a dark sign</h1>
              <p className="lead">We design, build, hang and repair signs all over Central Arkansas. Family owned since 2000.</p>
              <p className="acts"><a className="btn" href="#write">Write yours</a><a className="btn line" href="#fix">Fix a dead letter</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {SAY.map(([id, h, t], i) => <div key={id} className={`say ${id}`} data-at={i + 1}><h2>{h}</h2><p>{t}</p></div>)}
                <div className="say end" data-at="5"><h2>Turn yours on</h2><p>Tell us what it should say and where it goes.</p><p className="acts"><a className="btn" href={mail("A new sign", "Hi,\n\nWe need a new sign.\n\nIt should say:\n\nWhere it goes:\n\nMy phone number:\n\nThank you")}>Ask for a sign</a><a className="btn line" href={TEL}>Call {NUM}</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && <section className="tale" aria-label="How a sign is made">{SAY.map(([id, h, t, alt], i) => <figure key={id} className={i % 3 ? undefined : "wide"}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption><h2>{h}</h2><p>{t}</p></figcaption></figure>)}</section>}

        <section id="signs" className="road">
          <h2>Pick a side of the road</h2>
          <ul>{ROAD.map(([id, h, t, alt], i) => <li key={id} style={{ gridRow: i + 1 }}><img src={`/flat/${id}.webp`} width={1100} height={760} loading="lazy" alt={alt} /><h3>{h}</h3><p>{t}</p></li>)}<li className="more" style={{ gridRow: ROAD.length + 1 }}><h3>And the truck in your driveway</h3><p>We letter cars, trucks and trailers. Two police departments drive around with our work on their doors.</p></li></ul>
        </section>

        <Write />

        <section id="fix" className="part fix">
          <h2 aria-label="Open late, with two dead letters"><span aria-hidden="true">OPEN <i>L</i>ATE</span></h2>
          <div><p className="lead">Everybody in town has seen it. Nobody will tell you. So send us a photo of the letter that went out, and we come and fix it.</p><p className="acts"><a className="btn" href={mail("Our sign needs help", "Hi,\n\nPart of our sign is out. A photo is attached.\n\nWhat the sign says:\n\nWhat is broken:\n\nAddress:\n\nBest time to come:\n\nThank you")}>Send a photo</a><a className="btn line" href={TEL}>Call {NUM}</a></p></div>
        </section>

        <section className="part seen">
          <h2>You’ve read us before</h2>
          <p className="names">{SEEN.map((n) => <span key={n}>{n}</span>)}</p>
        </section>

        <section id="shop" className="part shop">
          <div className="sheet">
            <h2>The shop</h2>
            <p className="lead">A family business in Jacksonville, Arkansas. Come by with a sketch, a photo or just the name.</p>
            <address><a className="call" href={TEL}>{NUM}</a><p>2700 John Harden Drive<br />Jacksonville, AR 72076</p><p className="ways"><a className="at" href={MAP} target="_blank" rel="noreferrer"><MapPin size={22} weight="fill" /> Show the way</a><a className="at" href={`mailto:${BOX}`}><EnvelopeSimple size={22} weight="fill" /> {BOX}</a></p></address>
          </div>
          <div className="foot"><p>Action Sign &amp; Neon, Inc. · Sales, service, installation, design</p><p className="small">Unofficial demo by Kitebright Studio, a Punctum company. The company did not order it. <a href="/about-this-demo">About this demo</a></p></div>
        </section>
      </main>
    </>
  );
}

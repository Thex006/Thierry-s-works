"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { MAIL, NUM, NUM2, TEL, TEL2 } from "@/lib/job";
import { ModeSwitch, useMode } from "@/lib/mode";
import Job from "./Job";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const DRIP = ["drip", "Dripping?", "Taps, pipes, damp patches. Small leaks don’t stay small.", "A drop of water hits a full basin and throws up a crown"];
const SAY = [
  ["flicker", "Flickering?", "Lights, switches, wiring. The electrics are ours too.", "The glowing coiled wire inside a light bulb, very close"],
  ["shiver", "Shivering?", "Radiators, boilers, air conditioning. The cat found the last warm spot.", "A cold sitting room at night with rain on the window and a cat asleep in a red basket"],
  ["heat", "Not any more", "A cold radiator, a leak behind the wall, a draught at the window. That’s one call, not three.", "The same room through a heat camera: the radiator and the cat glow"],
  ["storm", "Lost some slates?", "Roofing is on the list as well.", "Slates flying back onto a roof in the rain"],
];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Simply Maintained</a>
        <nav aria-label="Main menu"><a href="#job">Get it fixed</a><a href="#work">Services</a><a href="#rent">Landlords</a><a href="#talk">Contact</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A drop of water hanging from a chrome tap, with the room upside down inside it" />}
            </div>
            <div className="words">
              <h1><span>Drip.</span> <span>Flicker.</span> <span>Shiver.</span> <span>Sorted.</span></h1>
              <p className="lead">We look after homes in London and Surrey, from one dripping tap to the whole refurbishment.</p>
              <p className="acts"><a className="btn" href="#job">Report a problem</a><a className="btn white" href={TEL}>Ring the office</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {SAY.map(([id, h, t], i) => <div key={id} className={`say ${id}`} data-at={i + 1}>{id === "heat" && <p className="warm" aria-hidden="true"><b data-warm>11.4</b> °C</p>}<h2>{h}</h2><p>{t}</p></div>)}
                <div className="say end" data-at="5"><h2>Sorted.</h2><p>Every trade the house needs, behind one phone number.</p><p className="acts"><a className="btn" href="#job">Report a problem</a><a className="btn white" href="#rent">I&rsquo;m a landlord</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="What we fix">
            {[DRIP, ...SAY].map(([id, h, t, alt], i) => <figure key={id} className={i === 2 || i === 3 ? "wide" : ""}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption className={id}><h2>{h}</h2><p>{t}</p></figcaption></figure>)}
            <figure><img src="/flat/sorted.webp" width={1600} height={900} loading="lazy" alt="Sunrise over the slate roofs and chimneys of London terraces" /><figcaption><h2>Sorted.</h2><p>Every trade the house needs, behind one phone number.</p></figcaption></figure>
          </section>
        )}

        <Job />

        <section id="work" className="part work">
          <h2>Three keys, one ring</h2>
          <ul>
            <li className="tag red"><div><h3>Maintenance</h3><p>Air conditioning, electrics, plumbing, heating and roofing. Or just a handyman for the afternoon.</p></div></li>
            <li className="tag blue"><div><h3>Management</h3><p>You own it, somebody rents it, and we take care of everything in between.</p></div></li>
            <li className="tag green"><div><h3>Refurbishment</h3><p>We design it, specify it, manage it and carry it out. The whole property, start to finish.</p></div></li>
          </ul>
        </section>

        <section id="rent" className="rent">
          <div className="part"><h2>You get the rent. We get the phone calls.</h2>
            <div className="two"><p className="lead">If the property is rented, you see the return and we see to the rest.</p><dl><div><dt>Your tenants</dt><dd>stay happy, because things get fixed.</dd></div><div><dt>Your paperwork</dt><dd>stays in order, so you stay legally compliant.</dd></div><div><dt>Your evenings</dt><dd>stay quiet.</dd></div></dl></div>
            <p className="acts"><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent("Managing my property")}`}>Ask about your property</a></p>
          </div>
        </section>

        <section id="talk" className="part talk">
          <h2><span lang="en">Talk to us.</span> <span lang="es">Hablamos español.</span> <span lang="fr">Nous parlons français.</span> <span lang="pt">Falamos português.</span></h2>
          <div className="lines">
            <p><span>London</span><a href={TEL}>{NUM}</a></p>
            <p><span>Surrey</span><a href={TEL2}>{NUM2}</a></p>
            <p><span>Email</span><a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a></p>
            <p><span>Office</span><a className="mail" href="https://www.google.com/maps/search/?api=1&query=675A+Fulham+Road+London+SW6+5PZ">675A Fulham Road, London SW6 5PZ <ArrowUpRight weight="bold" size={22} /></a></p>
          </div>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Simply Maintained did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

"use client";

import { EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { BOX, LOCAL, mail, MAP, NUM, TEL } from "@/lib/house";
import { ModeSwitch, useMode } from "@/lib/mode";
import Fill from "./Fill";
import Sizes from "./Sizes";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const SAY = [
  ["slide", "Everything rides this slide", "Flour, coffee, cocoa, baby powder. Your breakfast has been in here.", "Inside a polished steel spiral, with a river of colored powder on it"],
  ["jars", "Sixteen ounces. And again. And again.", "A filling machine only counts turns. So every turn has to carry exactly the same.", "Glass jars on a steel belt. One is being filled with chili powder, and the scale under it says 16.00 ounces"],
  ["sizes", "This is one turn", "Our smallest standard auger moves a pinch. The biggest moves half a quart.", "A row of polished steel augers, each with a small heap of yellow powder in front of it"],
  ["bent", "Bent? Don’t throw it out.", "We straighten shafts, add flights and take out nicks. That often saves you a new one.", "A steel auger on two blocks under a dial gauge"],
];
const TEST = mail("Free fill test", "Hi,\n\nWe would like to send you a product for the free fill test.\n\nProduct:\nFill weight:\nContainer:\nOur filling machine:\n\nMy phone number:\n\nThank you");

export default function Page() {
  const [ready, setReady] = useState(false), [cut, setCut] = useState(50), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Auger <span>Manufacturing Specialists</span></a>
        <nav aria-label="Main menu"><a href="#fill">What do you fill?</a><a href="#sizes">Sizes</a><a href="#make">Products</a><a href="#repair">Repairs</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
        <i className="turn" aria-hidden="true" />
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A polished steel auger as tall as a tower stands in a desert of yellow, red and white spices" />}
            </div>
            <div className="words">
              <h1>Every turn carries the same</h1>
              <p className="lead">We make the steel augers that fill the world’s jars, tins and bags. Since 1973, in Frazer, Pennsylvania.</p>
              <p className="acts"><a className="btn" href="#fill">Find your auger</a><a className="btn line" href={TEST}>Free fill test</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {SAY.map(([id, h, t], i) => <div key={id} className="say" data-at={i + 1}><h2>{h}</h2><p>{t}</p></div>)}
                <div className="say end" data-at="5"><h2>252 things on our list</h2><p>From activated carbon to zinc powder. Is yours one of them?</p><p className="acts"><a className="btn" href="#fill">What do you fill?</a><a className="btn line" href={TEL}>Call {NUM}</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && <section className="tale" aria-label="What an auger does">{SAY.slice(0, 3).map(([id, h, t, alt], i) => <figure key={id} className={i === 2 ? "wide" : undefined}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption><h2>{h}</h2><p>{t}</p></figcaption></figure>)}</section>}

        <Fill />
        <Sizes />

        <section id="make" className="part make">
          <h2 className="sr-only">Products</h2>
          <p>We make straight augers <img src="/flat/pill-straight.webp" width={320} height={120} alt="" loading="lazy" /> for things that pour, self feeding augers for things that don’t, <img src="/flat/pill-powder.webp" width={320} height={120} alt="" loading="lazy" /> and funnels to match. Helicoid and sectional flighting <img src="/flat/pill-flight.webp" width={320} height={120} alt="" loading="lazy" /> by the piece or by the skid. Spare parts for All-Fill, Mateer and Bartelt fillers.</p>
          <p className="lead">Also dividing heads, drip-free cut-off valves, bottom lifts, heated hoppers and dust shrouds. One piece or a production run, many orders ship the same day.</p>
        </section>

        <section id="repair" className="repair">
          <div className="twice" style={{ "--cut": `${cut}%` } as React.CSSProperties}><img src="/flat/fixed.webp" width={1600} height={760} alt="The same auger, straight and polished" loading="lazy" /><img className="old" src="/flat/bent.webp" width={1600} height={760} alt="A bent, dull auger with damaged edges" loading="lazy" /><input type="range" min={0} max={100} value={cut} onChange={(e) => setCut(+e.target.value)} aria-label="Before and after the repair" /></div>
          <div className="about-it"><h2>Mail us the bent one</h2><div><p className="lead">We look at it and call you with two numbers: what a repair costs and what a new one costs. Then you pick.</p><p className="acts"><a className="btn" href={mail("A worn auger for repair", "Hi,\n\nI am sending you an auger to look at.\n\nWhat is wrong with it:\nMachine it comes from:\nPhotos: attached\n\nPlease call me at:\n\nThank you")}>Tell us it’s coming</a></p></div></div>
        </section>

        <section id="test" className="part test">
          <h2>The free fill test</h2>
          <ol><li><b>1</b><p>cubic foot of your product</p></li><li><b>12</b><p>sample containers or pouches</p></li><li><b>0</b><p>dollars</p></li></ol>
          <div><p className="lead">Send us both. We run it, hit your weight and tell you which tooling does it best.</p><p className="acts"><a className="btn" href={TEST}>Set up a test</a></p></div>
        </section>

        <section id="shop" className="part shop">
          <h2><a href={TEL}>{NUM}</a></h2>
          <address><p>22A Bacton Hill Rd.<br />Frazer, Pennsylvania 19355</p><p className="ways"><a className="at" href={`tel:+${LOCAL.replace(/-/g, "")}`}><Phone size={22} weight="fill" /> {LOCAL}</a><a className="at" href={`mailto:${BOX}`}><EnvelopeSimple size={22} weight="fill" /> {BOX}</a><a className="at" href={MAP} target="_blank" rel="noreferrer"><MapPin size={22} weight="fill" /> Show the way</a></p></address>
          <div className="foot"><p>Auger Manufacturing Specialists · Since 1973</p><p className="small">Unofficial demo by Kitebright Studio, a Punctum company. The company did not order it. <a href="/about-this-demo">About this demo</a></p></div>
        </section>
      </main>
    </>
  );
}

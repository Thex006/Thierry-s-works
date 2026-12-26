"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { KINDS, NUM, TEL, wish } from "@/lib/floor";
import { ModeSwitch, useMode } from "@/lib/mode";
import Plan from "./Plan";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const GRADES = [
  ["prime", "Prime", "Clean, straight grain, even colour, no knots."],
  ["select", "Select", "Some change in grain and colour. Only small knots."],
  ["rustic", "Rustic", "Plenty of variation, large knots, dark streaks, some filled cracks."],
  ["extra", "Extra rustic", "Everything the tree had: knots, splits, cracks and pale sapwood."],
  ["aged", "Aged and sawn", "Roughened by hand, then smoked, oiled and stained."],
];
const JOBS = [
  ["The floor below", "We check it for damp and dips, and put it right before anything goes on top."],
  ["The old floor", "We take it up and take it out."],
  ["The furniture", "We move it out of the way, and back again."],
  ["The skirting", "New boards fitted, or door bars and scotia matched to your floor."],
  ["The doors", "Eased, so they still open over the new floor."],
  ["The windows", "Made to measure blinds, while we're there."],
];

function Swatches({ floor, pick, name }: { floor: number; pick: (i: number) => void; name: string }) {
  return <fieldset className="swatches"><legend className="sr-only">Pick a floor</legend>{KINDS.map((k, i) => <label key={k.id} className="pick"><input type="radio" name={name} checked={floor === i} onChange={() => pick(i)} /><img src={`/flat/s-${k.id}.webp`} width={160} height={120} alt="" /><span>{k.short}</span></label>)}</fieldset>;
}

export default function Page() {
  const [ready, setReady] = useState(false), [floor, setFloor] = useState(1), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []), pick = (i: number) => { wish.floor = i; setFloor(i); };
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Aspen Flooring</a>
        <nav aria-label="Main menu"><a href="#plan">Your room</a><a href="#oak">Oak grades</a><a href="#fitting">Fitting</a><a href="#find">Find us</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Aspen trees with golden leaves growing in a blue sitting room" />}
            </div>
            <div className="words">
              <h1>From forest to floor</h1>
              <p className="lead">Wood, carpet, Karndean and blinds, supplied and fitted by a family firm in Pyrford, near Woking.</p>
              <p className="acts slot"><a className="btn" href="#plan">Plan your room</a><a className="btn dark" href={TEL}>Ring the shop</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>First, what&rsquo;s underneath</h2><p>We check for damp and uneven floors, and fit an underlay that suits your heating.</p></div>
                <div className="say" data-at="2"><h2>Then wood, block by block</h2><p>Solid, engineered or laminate, from spotless to full of knots.</p></div>
                <div className="say" data-at="3"><h2>Or carpet, wall to wall</h2><p>Plain, heather, twist, loop or Berber. If it isn&rsquo;t in the showroom, we&rsquo;ll find it.</p></div>
                <div className="say" data-at="4"><h2>We move the sofa too</h2><p>Out before we start, and back when the floor is down.</p></div>
                <div className="say end" data-at="5"><h2>Try one on</h2><Swatches floor={floor} pick={pick} name="film" /><p className="acts"><a className="btn" href="#plan">Plan it for your room</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="What we do">
            <figure><img src="/flat/below.webp" width={1200} height={900} loading="lazy" alt="A bare floor with glowing heating pipes while oak blocks fall into place" /><figcaption><h2>First, what&rsquo;s underneath</h2><p>We check for damp and uneven floors, and fit an underlay that suits your heating.</p></figcaption></figure>
            <figure><img src="/flat/oak.webp" width={1200} height={900} loading="lazy" alt="A finished oak herringbone floor in the sun" /><figcaption><h2>Then wood, block by block</h2><p>Solid, engineered or laminate, from spotless to full of knots.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/roll.webp" width={1600} height={900} loading="lazy" alt="A carpet as wide as the room rolling out over the floor" /><figcaption><h2>Or carpet, wall to wall</h2><p>Plain, heather, twist, loop or Berber. If it isn&rsquo;t in the showroom, we&rsquo;ll find it.</p></figcaption></figure>
            <figure className="wide"><img src={`/flat/room-${KINDS[floor].id}.webp`} width={1600} height={900} loading="lazy" alt={`The same sitting room with this floor: ${KINDS[floor].name}`} /><figcaption><h2>Try one on</h2><Swatches floor={floor} pick={pick} name="flat" /></figcaption></figure>
          </section>
        )}

        <Plan floor={floor} pick={pick} />

        <section id="oak" className="oak">
          <div className="part"><h2>How many knots do you like?</h2><p className="lead">The grade tells you how much of the tree you&rsquo;ll see. All five are oak.</p></div>
          <ol>{GRADES.map(([id, n, t]) => <li key={id} style={{ backgroundImage: `url(/flat/grade-${id}.webp)` }}><div><h3>{n}</h3><p>{t}</p></div></li>)}</ol>
        </section>

        <section id="fitting" className="part fitting">
          <h2>We do the awkward bits</h2>
          <ul>{JOBS.map(([n, t]) => <li key={n}><h3>{n}</h3><p>{t}</p></li>)}</ul>
        </section>

        <section className="part marks" aria-label="Reviews">
          <p className="big"><b>10</b> out of 10</p>
          <div><p className="lead">That&rsquo;s the average of 100 reviews on Checkatrade, where the firm has been a member since November 2009.</p><p className="acts"><a className="btn dark" href="https://www.checkatrade.com/trades/aspenflooringltd">Read them there <ArrowUpRight weight="bold" size={20} /></a></p></div>
        </section>

        <section id="find" className="part find">
          <h2>At the Old Post Office</h2>
          <div className="two">
            <div><p className="lead">Coldharbour Road, Pyrford<br />Woking GU22 8SN</p><p>Walk on the samples in the showroom, or ask us to bring them to your home.</p><p className="acts slot"><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Aspen+Flooring+Coldharbour+Road+Pyrford+GU22+8SN">Open the map <ArrowUpRight weight="bold" size={20} /></a><a className="btn pale" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a></p></div>
            <div><h3>Nearer Hampshire?</h3><p>Our sister shop is Carpetbaggers, 7 Headley Road, Liphook GU30 7NS.</p><p><a className="under" href="tel:+441428724449">01428 724449</a></p></div>
          </div>
          <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Aspen Flooring did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
        </section>
      </main>
    </>
  );
}

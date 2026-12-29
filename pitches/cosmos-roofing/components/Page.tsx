"use client";

import { Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { NUM, TEL } from "@/lib/house";
import { ModeSwitch, useMode } from "@/lib/mode";
import Eichler from "./Eichler";
import Owners from "./Owners";
import Promise20 from "./Promise20";
import Roofs from "./Roofs";
import Star from "./Star";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const TALE = [
  ["layers", "More than what you see", "Wood, a waterproof layer, battens, then the roof you look at. If one of them is wrong, the rain finds it.", "The roof of the house coming apart in the night, layer by layer, with warm light shining up from the rooms"],
  ["bay", "22,000 roofs, 22,000 lights", "That’s how many we have put on around the Bay since 1975. Here is one light for each.", "San Francisco Bay at night from high above, with thousands of small yellow lights along its streets"],
  ["dawn", "Four roofs, one house", "Tile, cedar, shingle or steel. Try them on further down.", "The house at sunrise, half of its roof already changed from clay tile to cedar"],
  ["trails", "Twenty years of stars, one guarantee", "Labor and materials. If you sell the house, it goes to the new owner.", "Star trails turning round the North Star above the house"],
];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><Star /> Cosmos <span>Roofing</span></a>
        <nav aria-label="Main menu"><a href="#roofs">Roofs</a><a href="#flat">Eichlers</a><a href="#promise">20 years</a><a href="#owners">The owners</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A mid century house with a clay tile roof at night, warm light behind its glass front, the Milky Way above it" />}
            </div>
            <div className="words">
              <h1>All that’s between you and the cosmos</h1>
              <p className="lead">Family roofers in Mountain View since 1975. One of the three owners looks at your roof, and stays with the job until it’s done.</p>
              <p className="acts"><a className="btn" href="#owners">Free roof evaluation</a><a className="btn line" href="#roofs">Try on a roof</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>{TALE[0][1]}</h2><p>{TALE[0][2]}</p></div>
                <div className="say" data-at="2"><h2><span className="count" data-count aria-hidden="true">22,000</span> <span>roofs since 1975</span></h2><p>One light for each of them, on real Bay Area streets.</p></div>
                <div className="say" data-at="3"><h2 className="kind" data-kind>Clay tile</h2><p>The house stays the same. The roof is up to you.</p></div>
                <div className="say" data-at="4"><h2>Year <span className="count" data-years aria-hidden="true">20</span> of 20</h2><p>Our guarantee covers labor and materials. If you sell the house, it goes to the new owner.</p></div>
                <div className="say end" data-at="5"><h2>Look up. How’s your roof?</h2><p>We’ll come and tell you. The evaluation is free.</p><p className="acts"><a className="btn" href={TEL}>Call {NUM}</a><a className="btn line" href="#owners">Write to us</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Our story">
            {TALE.map(([id, h, t, alt], i) => <figure key={id} className={i === 1 ? "wide" : i === 0 ? "wide" : undefined}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption><h2>{h}</h2><p>{t}</p></figcaption></figure>)}
          </section>
        )}
        <Roofs />
        <Eichler />
        <Promise20 />
        <Owners />
      </main>
    </>
  );
}

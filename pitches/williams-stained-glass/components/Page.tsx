"use client";

import { Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { mail, NUM, TEL } from "@/lib/house";
import { ModeSwitch, useMode } from "@/lib/mode";
import Draw from "./Draw";
import Visit from "./Visit";
import Wash from "./Wash";
import Work from "./Work";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const SAY = [
  ["city", "Your city, in glass", "This is the real map of downtown Pittsburgh, in 1,579 pieces. Bring us a photo, a sketch or just an idea, and we draw your window.", "The towers of downtown Pittsburgh made of colored glass and lead, with the three rivers and the yellow bridges"],
  ["pieces", "Every color is its own piece", "Cut by hand, sorted, fitted, then held together with lead.", "A thousand loose pieces of colored glass sorted into a ring on a light table"],
  ["old", "Then a hundred years go by", "Soot, bent lead, broken corners. We wash old windows, flatten them and repair them.", "An old church window, half brown with soot and half washed bright"],
  ["floor", "The sun does the rest", "All day long, and never the same way twice.", "Colored light from the window lying on a stone floor next to a rocking chair"],
];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Williams <span>Stained Glass</span></a>
        <nav aria-label="Main menu"><a href="#work">What we make</a><a href="#draw">Draw yours</a><a href="#repair">Repairs</a><a href="#visit">Visit</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A big stained glass window showing the map of Pittsburgh, its colored light falling on a stone floor" />}
            </div>
            <div className="words">
              <h1>Daylight, made to order</h1>
              <p className="lead">Stained glass from a Pittsburgh family studio, drawn and built by hand since 1984.</p>
              <p className="acts"><a className="btn" href="#draw">Color your own window</a><a className="btn line" href="#repair">Repair an old one</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {SAY.map(([id, h, t], i) => <div key={id} className={`say ${id}`} data-at={i + 1}><h2>{h}</h2><p>{t}</p></div>)}
                <div className="say end" data-at="5"><h2>Which window would you change?</h2><p>Send us a photo of it. The drawing and the price are free.</p><p className="acts"><a className="btn" href={mail("A photo of our window", "Hi,\n\nHere is a photo of the window we would like to change.\n\nSize, about:\n\nWhat we have in mind:\n\nOur town:\n\nThank you")}>Send a photo</a><a className="btn line" href={TEL}>Call {NUM}</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && <section className="tale" aria-label="How a window is made">{SAY.map(([id, h, t, alt], i) => <figure key={id} className={i % 3 ? undefined : "wide"}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption><h2>{h}</h2><p>{t}</p></figcaption></figure>)}</section>}
        <Work />
        <Draw />
        <Wash />
        <Visit />
      </main>
    </>
  );
}

"use client";

import { Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { MAP, NUM, TEL } from "@/lib/house";
import { ModeSwitch, useMode } from "@/lib/mode";
import Find from "./Find";
import Food from "./Food";
import Six from "./Six";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const SAY = [
  ["cloves", "Even the ice cream", "Nothing leaves our kitchen without garlic in it.", "A garlic bulb opening like a flower, with peeled cloves flying out"],
  ["shots", "Then there’s the bar", "Loaded, end to end. No two glasses are the same.", "Rows of shot glasses filling with drinks in every colour"],
  ["count", "101 shots", "Go on, count them. We’ll wait.", "101 full shot glasses seen from above, standing in the shape of the number 101"],
  ["blood", "Number one is the Bloodshot", "Vodka, tomato, garlic, chili and spices. This is the view from inside.", "Inside a red drink, looking up at the light, with chili flakes and garlic cloves sinking"],
];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Garlic <i>&amp;</i> Shots</a>
        <nav aria-label="Main menu"><a href="#shots">101 shots</a><a href="#food">Food</a><a href="#find">Find us</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Ring ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A purple striped garlic bulb in the moonlight" />}
            </div>
            <div className="words">
              <h1><span>Beware</span> <span>of garlic</span></h1>
              <p className="lead">A kitchen full of garlic and a bar loaded with 101 shots, on Frith Street in Soho.</p>
              <p className="acts"><a className="btn" href="#shots">Load a six&#8209;shooter</a><a className="btn line" href="#food">See the food</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {SAY.map(([id, h, t], i) => <div key={id} className={`say ${id}`} data-at={i + 1}><h2>{h}</h2><p>{t}</p>{id === "shots" && <p className="tally" aria-hidden="true"><b data-full>0</b> of 101 poured</p>}</div>)}
                <div className="say end" data-at="5"><h2>No vampires since 1989</h2><p>14 Frith Street, Soho. Open every day from five.</p><p className="acts"><a className="btn" href="#shots">Load a six&#8209;shooter</a><a className="btn line" href={MAP}>Get directions</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="What to expect">
            {SAY.map(([id, h, t, alt], i) => <figure key={id} className={i > 1 ? `wide ${id}` : id}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption><h2>{h}</h2><p>{t}</p></figcaption></figure>)}
            <figure className="wide"><img src="/flat/moon.webp" width={1600} height={900} loading="lazy" alt="A garlic bulb as the full moon over a street at night, and bats flying away" /><figcaption><h2>No vampires since 1989</h2><p>14 Frith Street, Soho. Open every day from five.</p></figcaption></figure>
          </section>
        )}
        <Six />
        <Food />
        <Find />
      </main>
    </>
  );
}

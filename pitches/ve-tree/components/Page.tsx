"use client";

import { Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { NUM, TEL } from "@/lib/house";
import { ModeSwitch, useMode } from "@/lib/mode";
import Age from "./Age";
import Crew from "./Crew";
import Work from "./Work";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const SAY = [
  ["two", "Two firemen, one side job", "Vic and Ed were high school friends. In 1972 they started cutting trees around Orange. Then they left the fire department to do only that.", "Looking up along the trunk of a big tree into its crown"],
  ["storm", "When the wind wins", "A limb over the roof can’t wait for office hours. Ring us for emergency call outs.", "A broken limb hanging on an orange rope in a night storm, lit by work lights"],
  ["rings", "", "", "A cut trunk whose rings sink into a deep funnel, one step for every year since 1972"],
  ["chips", "95% goes back to work", "About that much of what we cut gets recycled. It comes back as mulch and firewood.", "Fresh wood chips whirling through the evening sun"],
  ["seed", "Then we plant the next one", "Right where the old one stood.", "A young tree growing out of a bed of fresh mulch"],
];

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">V&amp;E <span>Tree Service</span></a>
        <nav aria-label="Main menu"><a href="#work">What we do</a><a href="#age">Your tree’s age</a><a href="#crew">Who we are</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="A big jacaranda on a golden California hill, with the evening sun behind it" />}
            </div>
            <div className="words disc">
              <h1>Up in the trees since 1972</h1>
              <p className="lead">Trimming, removal and tree care for homes, businesses and cities all over Southern California.</p>
              <p className="acts"><a className="btn" href="#crew">Free estimate</a><a className="btn line" href="#age">How old is your tree?</a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                {SAY.map(([id, h, t], i) => <div key={id} className={`say ${id}`} data-at={i + 1}>{id === "rings" ? <><h2>One ring a year</h2><p className="year" data-year aria-hidden="true">2026</p><p data-note aria-hidden="true">Today’s bark. Every ring further in is one year back.</p></> : <><h2>{h}</h2><p>{t}</p></>}</div>)}
                <div className="say end disc" data-at="6"><h2>Got a tree that needs us?</h2><p>We’ll come out and look at it. Estimates are free.</p><p className="acts"><a className="btn" href={TEL}>Call {NUM}</a><a className="btn line" href="#crew">Write to Ed</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Our story">
            {SAY.map(([id, h, t, alt], i) => <figure key={id} className={i === 2 ? "wide" : undefined}><img src={`/flat/${id}.webp`} width={1600} height={900} loading="lazy" alt={alt} /><figcaption><h2>{h || "One ring a year"}</h2><p>{t || "This trunk has 54 of them. The one in the middle is 1972, the year Vic and Ed started."}</p></figcaption></figure>)}
            <figure className="wide"><img src="/flat/bloom.webp" width={1600} height={900} loading="lazy" alt="The same tree on the hill, full of purple jacaranda blossom" /><figcaption><h2>Got a tree that needs us?</h2><p>We’ll come out and look at it. Estimates are free.</p></figcaption></figure>
          </section>
        )}
        <Work />
        <Age />
        <Crew />
      </main>
    </>
  );
}

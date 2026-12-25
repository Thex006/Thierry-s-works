"use client";

import { ArrowRight, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { PHONE, TEL } from "@/lib/fish";
import { ModeSwitch, useMode } from "@/lib/mode";
import { Fresh } from "./Fresh";
import { Season } from "./Season";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const MAP = "https://www.google.com/maps/search/?api=1&query=The%20Chelsea%20Fishmonger%2C%20Cale%20Street%2C%20London%20SW3%203QU";
const links = [["#season", "Good this month"], ["#fresh", "Is it fresh?"], ["#shop", "The shop"], ["#visit", "Find us"]] as const;

const HOURS = [["Monday", ""], ["Tuesday", "9am to 5pm"], ["Wednesday", "9am to 5pm"], ["Thursday", "9am to 5pm"], ["Friday", "9am to 5pm"], ["Saturday", "9am to 3pm"], ["Sunday", ""]] as const;
function Hours() {
  const [day, setDay] = useState(-1);
  useEffect(() => { const d = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "Europe/London" }).format(new Date()); setDay(HOURS.findIndex(([n]) => n === d)); }, []);
  return <dl className="hours">{HOURS.map(([d, open], i) => <div key={d} data-today={i === day || undefined}><dt>{d}{i === day && <em> (today)</em>}</dt><dd>{open || "Call first"}</dd></div>)}</dl>;
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">The Chelsea Fishmonger</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call the shop: ${PHONE}`}><Phone weight="fill" size={20} /> <span>{PHONE}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Fresh fish on Cale Street since 1995</h1>
              <p className="lead">Picked by hand every day from the Cornish market at Newlyn and from Billingsgate.</p>
              <p className="acts"><a className="btn" href="#season"><span>What&rsquo;s good this month</span> <ArrowRight weight="bold" size={20} /></a><a className="btn line" href="#visit"><span>Opening hours</span></a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Scroll, and go under the ice</p>
                <div className="say" data-at="1"><h2>Follow the mackerel home</h2><p>The ice is the last stop. Let&rsquo;s go back to the first.</p></div>
                <div className="say light" data-at="2"><h2>Mackerel travel by the thousand</h2><p>The fishmonger buys from small boats that land at Newlyn, in the far west of Cornwall.</p></div>
                <div className="say light" data-at="3"><h2>Look at the sand again</h2><p>Flatfish lie so still you&rsquo;d swim right over them. Turbot is Rex&rsquo;s favourite.</p></div>
                <div className="say light" data-at="4"><h2>Mount&rsquo;s Bay, Cornwall</h2><p>Newlyn harbour is on this bay, nearly 300 miles by road from Chelsea.</p></div>
                <div className="say end" data-at="5"><h2>And onto the ice</h2><p>Tuesday to Saturday, on Cale Street.</p><p><a className="btn" href="#season"><span>What&rsquo;s good this month</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Where the fish comes from, in pictures">
            <figure><img src="/flat/shoal.webp" width={1100} height={760} loading="lazy" alt="A huge shoal of mackerel under water, the sun shining down between them" /><figcaption><h2>Mackerel travel by the thousand</h2><p>The fishmonger buys from small boats that land at Newlyn, in the far west of Cornwall.</p></figcaption></figure>
            <figure><img src="/flat/bay.webp" width={1100} height={760} loading="lazy" alt="A white wooden fishing boat in front of St Michael's Mount at golden hour" /><figcaption><h2>Mount&rsquo;s Bay, Cornwall</h2><p>Newlyn harbour is on this bay, nearly 300 miles by road from Chelsea.</p></figcaption></figure>
          </section>
        )}

        <section id="season" className="part month">
          <div className="head"><h2>What&rsquo;s good this month?</h2><p>Tap what you fancy, say how many you are, and read the list out on the phone. They&rsquo;ll put it aside for you.</p></div>
          <Season />
        </section>

        <section id="fresh" className="part fresh">
          <div className="head"><h2>Four ways to tell a fresh fish</h2></div>
          <Fresh />
        </section>

        <section id="shop" className="part shop">
          <h2>One shop, one street, over thirty years of fish</h2>
          <div className="tell">
            <p>Rex Goldsmith has worked with fish since age 13. The Chelsea Fishmonger opened in 1995, just off Chelsea Green, and it&rsquo;s still the only one.</p>
            <p>The fish comes from small inshore boats and line fishing wherever possible. If the North Sea is short of something, it stays off the counter.</p>
            <p>Not sure what to cook? Tell them who&rsquo;s coming to dinner and ask what looks best today.</p>
          </div>
        </section>

        <section id="visit" className="part visit">
          <h2>Come and choose your fish</h2>
          <div className="ways">
            <div><h3>Opening hours</h3><Hours /><p className="small">Please call first around holidays.</p></div>
            <div><h3>The shop</h3><p>Cale Street, Chelsea Green,<br />London SW3 3QU</p><p><a className="btn" href={MAP}><span>Get directions</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>Reserve by phone</h3><p className="big"><a href={TEL}>{PHONE}</a></p><p>Ring in the morning and they&rsquo;ll put your fish aside.</p></div>
          </div>
          <p className="small foot">Unofficial demo made by Kitebright Studio. The Chelsea Fishmonger didn&rsquo;t order or approve it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { FILMS } from "@/lib/films";
import { ModeSwitch, useMode } from "@/lib/mode";
import { PROPS, SETS, type Prop } from "@/lib/props";
import { LINES } from "@/lib/lines";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const MAIL = "info@lacquerchest.com", MAP = "https://www.google.com/maps/search/?api=1&query=The%20Lacquer%20Chest%2C%2075%20Kensington%20Church%20Street%2C%20London%20W8%204BG";
const links = [["#screen", "On screen"], ["#hire", "Prop hire"], ["#shop", "The shop"], ["#story", "Since 1959"], ["#visit", "Visit"]] as const;
const letter = (subject: string, body: string) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const day = (d: string) => (d ? new Date(`${d}T12:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" }) : "");
const JOBS = ["Film or TV", "Food pictures", "Magazine or advert", "Shop window", "Something else"] as const;

/** A props table the way film crews lay one out: brown paper, a drawn outline for every piece, and a gap when it is on set. */
function Table() {
  const [list, setList] = useState<Prop[]>(["lantern", "jug"]), [job, setJob] = useState(0), [from, setFrom] = useState(""), [to, setTo] = useState(""), [more, setMore] = useState("");
  const flip = (k: Prop) => setList((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k])), name = (k: Prop) => PROPS.find((x) => x[0] === k)![1], when = from && to ? `${day(from)} to ${day(to)}` : from ? `from ${day(from)}` : to ? `back by ${day(to)}` : "";
  const wrong = !!from && !!to && to < from, extra = more.split("\n").map((x) => x.trim()).filter(Boolean), all = [...list.map(name), ...extra];
  const body = `Hello,\n\nWe'd like to hire props for: ${JOBS[job].toLowerCase()}.\n${when ? `Dates: ${when}.\n` : ""}\nWe're looking for:\n${all.map((x) => `- ${x}`).join("\n") || "- "}\n\nDo you have something like these, and what would the hire cost?\n\nThank you,\n`;
  return (
    <div className="hire">
      <div className="table">
        <div className="sets" role="group" aria-label="Start with a set"><span>Dress me</span>{SETS.map(([k, n]) => <button key={k} type="button" onClick={() => setList(PROPS.filter((x) => x[2] === k).map((x) => x[0]))}>{n}</button>)}<button type="button" onClick={() => setList([])}>Nothing yet</button></div>
        <ul>
          {PROPS.map(([k, n]) => { const on = list.includes(k); return (
            <li key={k}><button type="button" aria-pressed={on} onClick={() => flip(k)}>
              <svg viewBox="0 0 440 440" aria-hidden="true"><path d={LINES[k]} /></svg>
              <img src={`/props/${k}.webp`} width={440} height={440} alt="" loading="lazy" />
              <span className="tag">{n}</span><em aria-hidden="true">on set</em>
            </button></li>); })}
        </ul>
        <p className="small">Example pieces, not the shop&apos;s own stock. The real shelves hold far more.</p>
      </div>
      <form className="sheet" onSubmit={(e) => e.preventDefault()} aria-label="Hire list">
        <h3>Hire list</h3>
        <label>What is it for?<select value={job} onChange={(e) => setJob(+e.target.value)}>{JOBS.map((j, i) => <option key={j} value={i}>{j}</option>)}</select></label>
        <div className="dates"><label>Out<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label><label>Back<input type="date" value={to} min={from || undefined} aria-invalid={wrong || undefined} aria-describedby="when" onChange={(e) => setTo(e.target.value)} /></label></div>
        <p id="when" className="wrong" role="status">{wrong ? "The way back is before the way out." : ""}</p>
        <ol aria-live="polite">{list.map((k) => <li key={k}><span>{name(k)}</span><button type="button" onClick={() => flip(k)} aria-label={`Take ${name(k)} off the list`}><X weight="bold" size={15} /></button></li>)}{!list.length && <li className="none">Pick something from the table</li>}</ol>
        <label>Anything else? One per line<textarea rows={2} value={more} onChange={(e) => setMore(e.target.value)} placeholder={"Twelve odd spoons\nA birdcage"} /></label>
        <a className="btn" href={letter(`Prop hire: ${JOBS[job].toLowerCase()}, ${all.length} ${all.length === 1 ? "piece" : "pieces"}`, body)}><span>Email this list</span> <EnvelopeSimple weight="bold" size={20} /></a>
        <p className="small">It opens in your own email, so you can change it first. Or call hire on <a href="tel:+442079382070">020 7938 2070</a>.</p>
      </form>
    </div>
  );
}

/** Names of pieces the shop has shown on its own website. */
const PIECES = ["Guernsey stool", "Peg doll", "Large beer jug", "Bristol Delft charger", "Correction chair", "Arts and Crafts lantern", "Noah’s Ark", "Rocking toy bird", "Botanical watercolour", "Zulu aeroplane", "Norwegian child’s chair", "Wedgwood Nelson plaque"] as const;

const HOURS = [["Monday", "10:00 to 4:00"], ["Tuesday", "10:00 to 4:00"], ["Wednesday", "10:00 to 4:00"], ["Thursday", "10:00 to 4:00"], ["Friday", "10:00 to 4:00"], ["Saturday", "10:30 to 4:00, shop only"], ["Sunday", "Closed"]] as const;
function Hours() {
  const [now, setNow] = useState(-1);
  useEffect(() => { const d = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "Europe/London" }).format(new Date()); setNow(HOURS.findIndex(([x]) => x === d)); }, []);
  return <dl className="hours">{HOURS.map(([d, h], i) => <div key={d} data-today={i === now || undefined}><dt>{d}{i === now && <em> (today)</em>}</dt><dd>{h}</dd></div>)}</dl>;
}

const Mark = () => <svg viewBox="0 0 44 40" aria-hidden="true"><path d="M3 15C3 7 9 3 22 3s19 4 19 12v3H3z" fill="#e9ab1c" /><path d="M3 21h38v16H3z" fill="#e9ab1c" /><path d="M17 17h10v11a5 5 0 0 1-10 0z" fill="#d43a1e" stroke="#0a3323" strokeWidth="2.5" /></svg>;

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><Mark /><span>The Lacquer Chest</span></a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="#hire"><span>Hire props</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            {mode === "3d" && (
              <>
                <div className="print" aria-hidden="true"><p><b>Lunch, from above</b><span>Jug, bowl, board and pan: hired</span></p></div>
                <div className="clap" aria-hidden="true"><div><img src="/set/slate.webp" width={1300} height={1040} alt="" /><img className="stick" src="/set/stick.webp" width={1300} height={1040} alt="" /></div></div>
              </>
            )}
            <div className="words">
              <h1><span>Antiques to buy.</span> <span>Props to hire.</span></h1>
              <p className="lead">One packed shop on Kensington Church Street. We&apos;ve dealt in old things since 1959 and lent them to films, cookbooks and shop windows since the early 1960s.</p>
              <p className="acts"><a className="btn" href="#hire"><span>Start a hire list</span> <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#visit"><span>Visit the shop</span></a></p>
              {mode === "3d" && <p className="hint">Scroll to see where it all ends up</p>}
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="line" data-at="1"><h2>Everything here has a past</h2><p>Some of it has a film career too.</p></div>
                <div className="line" data-at="2"><h2>A set starts with an empty room</h2><p>Then somebody rings Kensington.</p></div>
                <div className="line" data-at="3"><h2>By lunchtime it&apos;s a farmhouse</h2><p>Three walls, one lamp for the sun, and a table full of our things.</p></div>
                <div className="line dark" data-at="4"><h2>Hundreds of cookbooks started like this</h2></div>
                <div className="line" data-at="5"><h2>Same lantern, midnight at sea</h2></div>
                <div className="line" data-at="6"><h2>The sea is a painted cloth</h2><p>The old things are real.</p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="One lantern, two film sets">
            <figure><img src="/flat/kitchen.webp" width={1200} height={675} loading="lazy" alt="A farmhouse kitchen seen from outside: three walls held up by timber, a film lamp, a camera on a tripod" /><figcaption><h2>By lunchtime it&apos;s a farmhouse</h2><p>Three walls, one lamp for the sun, and a table full of our things.</p></figcaption></figure>
            <figure><img src="/flat/ship.webp" width={1200} height={675} loading="lazy" alt="The same lantern swinging in a ship's cabin at night, with a chart, goblets and binoculars on the table" /><figcaption><h2>Same lantern, midnight at sea</h2><p>The sea is a painted cloth. The old things are real.</p></figcaption></figure>
          </section>
        )}

        <section id="screen" className="screen">
          <div className="head"><h2>You&apos;ve seen our shelves before</h2><p>Films and series the hire store has worked with.</p></div>
          <ul>{FILMS.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>

        <section id="hire" className="part props">
          <div className="head"><h2>Lay out your props table</h2><p>Pick the kind of thing you need. We&apos;ll look on the shelves.</p></div>
          <Table />
        </section>

        <section id="shop" className="part floor">
          <div className="head"><h2>All of it&apos;s for sale, until it isn&apos;t</h2><p>Things like these have hung about in the shop. Ask what&apos;s in this week, because there&apos;s only ever one of each.</p></div>
          <ul className="tags">{PIECES.map((p, i) => <li key={p} style={{ "--i": i } as React.CSSProperties}><a href={letter(`Is the ${p} still here?`, `Hello,\n\nIs the ${p} still in the shop? If it's gone, do you have anything like it?\n\nThank you,\n`)}><b>{p}</b><span>Still here? Ask</span></a></li>)}</ul>
        </section>

        <section id="story" className="part story">
          <figure><img src="/flat/shelf.webp" width={1400} height={1050} loading="lazy" alt="Old brass, books, jugs and a storm lantern on dark green shop shelves" /></figure>
          <div className="text">
            <h2>One shop, since 1959</h2>
            <p className="lead">The Lacquer Chest opened in the early 1950s. Vivian and Gretchen Andersen took it over in 1959, and it&apos;s still the place people send you when nobody else has one.</p>
            <dl>
              <div><dt>The regulars</dt><dd>Terence Conran, Ossie Clark, Alan Bennett, Lee Miller, Julie Christie, and a student called David Hockney.</dd></div>
              <div><dt>The find</dt><dd>Two clocks by Charles Rennie Mackintosh.</dd></div>
              <div><dt>The hire store</dt><dd>Started in the early 1960s. Food pictures, cookbooks, adverts, films and television.</dd></div>
            </dl>
            <blockquote><p>“rare, old-fashioned, slightly mad and wonderful place”</p><cite>Diana Henry, food writer</cite></blockquote>
          </div>
        </section>

        <section id="visit" className="part visit">
          <h2>Come and rummage</h2>
          <div className="ways">
            <div><h3>Open</h3><Hours /></div>
            <div><h3>75 Kensington Church Street</h3><p>London W8 4BG, between Notting Hill Gate and High Street Kensington stations.</p><p><a className="btn" href={MAP}><span>Get directions</span> <MapPin weight="bold" size={20} /></a></p></div>
            <div><h3>Talk to us</h3><p>Shop: <a href="tel:+442079371306"><Phone weight="bold" size={18} /> 020 7937 1306</a><br />Prop hire: <a href="tel:+442079382070"><Phone weight="bold" size={18} /> 020 7938 2070</a></p><p><a href={`mailto:${MAIL}`}>{MAIL}</a></p></div>
          </div>
          <p className="small foot">Unofficial demo by Kitebright Studio. The Lacquer Chest Limited hasn&apos;t ordered or approved it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

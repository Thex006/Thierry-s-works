"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "info@booksforcooks.com", tel = "tel:+442072211992";
const letter = (subject: string, body: string) => `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const links = [["#find", "Find a book"], ["#lunch", "Lunch"], ["#story", "Our story"], ["#visit", "Visit"]] as const;

/** The shelf: [name on the spine, how it reads in the letter, height of the book in percent]. */
const SHELF = [["Bread", "bread", 92], ["Thai", "Thai cooking", 84], ["Chefs", "chefs' own books", 100], ["Italy", "Italian cooking", 88], ["Japan", "Japanese cooking", 80], ["India", "Indian cooking", 95], ["Fish", "fish", 86], ["Vegetables", "vegetables", 97], ["Puddings", "puddings", 82], ["Baking", "baking", 90], ["History", "food history and biography", 99], ["Fiction", "food in fiction", 78], ["Chemistry", "kitchen chemistry", 87], ["Children", "cooking with children", 81], ["Wine", "wine", 96], ["Surprise me", "whatever you like best right now", 89]] as const;

const YEARS = [
  ["1983", "Heidi Lascelles, once a nurse, opens a tiny cookbook shop on Blenheim Crescent. London is an unlikely place for one."],
  ["Soon", "Books and customers no longer fit. The shop moves across the road and gets a kitchen, so recipes can be tried out."],
  ["1992", "Rosie walks in as a customer and walks out with a job. A year later Eric comes in too."],
  ["1995", "The first cookery workshops, on Sundays. The first cookbook of our own test kitchen favourites comes out as well."],
  ["2001", "Heidi retires. Rosie and Eric become the owners."],
] as const;

/** Days a bank holiday in England falls on, with the ones that move with Easter. */
function holiday(t: Date) {
  const y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate(), w = t.getUTCDay();
  if (w === 1 && ((m === 5 && (d <= 7 || d > 24)) || (m === 8 && d > 24))) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, k = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  const off = (t.getTime() - Date.UTC(y, Math.floor(k / 31) - 1, (k % 31) + 1)) / 864e5;
  return off === -2 || off === 1;
}
/** Open or closed, by the clock in London: Tuesday to Saturday 10 to 6, with the summer and Christmas breaks. */
function openAt(now: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, Number(x.value)])), h = p.hour + p.minute / 60;
  if ((p.month === 12 && p.day >= 24) || (p.month === 1 && p.day <= 2)) return "Closed for Christmas and New Year. Ring before you come.";
  if (p.month === 8 && p.day >= 11) return "Closed for the last three weeks of August.";
  const works = (i: number) => { const t = new Date(Date.UTC(p.year, p.month - 1, p.day + i)); return t.getUTCDay() > 1 && !holiday(t); };
  if (works(0) && h >= 10 && h < 18) return "Open now, until 6 pm";
  let i = h < 10 ? 0 : 1; while (!works(i)) i++;
  const day = i === 0 ? "today" : i === 1 ? "tomorrow" : `on ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(Date.UTC(p.year, p.month - 1, p.day + i)).getUTCDay()]}`;
  return `Closed now, opens ${day} at 10 am`;
}

function Finder() {
  const [on, setOn] = useState<string[]>([]), [gift, setGift] = useState(false), [post, setPost] = useState(false), [note, setNote] = useState(""), flip = (n: string) => setOn((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]));
  const chosen = SHELF.filter(([n]) => on.includes(n)), text = `Dear Books for Cooks,\n\nCould you recommend some books on:\n${chosen.map(([, s]) => `- ${s}`).join("\n")}\n\n${gift ? "It is a present." : "It is for me."} ${post ? "Please post it. My address:" : "I can come to the shop."}${note ? `\n\n${note}` : ""}\n\nName:\nPhone:`;
  const pair = (name: string, now: boolean, set: (b: boolean) => void, words: [string, string]) => <fieldset className="chips"><legend className="sr-only">{name}</legend>{words.map((w, i) => <label key={w} className="chip"><input type="radio" name={name} className="sr-only" checked={now === !!i} onChange={() => set(!!i)} />{w}</label>)}</fieldset>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); location.href = letter("A book recommendation, please", text); }}>
      <ul className="shelf">{SHELF.map(([n, , h], i) => <li key={n} style={{ "--h": h / 100 } as React.CSSProperties}><button type="button" aria-pressed={on.includes(n)} aria-label={n} onClick={() => flip(n)}><img src={`/flat/spines/${i}.webp`} width={132} height={768} alt="" loading="lazy" /></button></li>)}</ul>
      <div className="desk">
        <p className="pick" role="status">{chosen.length ? <>Pulled out: <b>{chosen.map(([n]) => n).join(", ")}</b></> : "Pull out the ones you fancy."}</p>
        <div className="how">{pair("Who is it for?", gift, setGift, ["For me", "A present"])}{pair("How do you want it?", post, setPost, ["I'll come by", "Post it to me"])}</div>
        <label className="note">What do you like to cook?<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Weeknight suppers, nothing fiddly" /></label>
        <p className="acts"><button type="submit" className="btn" disabled={!chosen.length}>Ask the shop <EnvelopeSimple weight="bold" size={20} /></button>{chosen.length > 0 && <button type="button" className="btn ghost" onClick={() => setOn([])}>Put them back <X weight="bold" size={18} /></button>}</p>
        <p className="small">Opens your own email with the letter written. We post books all over the world.</p>
      </div>
    </form>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), [open, setOpen] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  useEffect(() => { const tick = () => setOpen(openAt(new Date())); tick(); const t = setInterval(tick, 30000); return () => clearInterval(t); }, []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Books for Cooks</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={tel} aria-label="Call 020 7221 1992"><Phone weight="bold" size={20} /> <span>020 7221 1992</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>We really do <em>cook</em> the books</h1>
              <p className="lead">Over 8,000 cookbooks in Notting Hill, and a test kitchen at the back that tries the recipes out for lunch.</p>
              <p className="acts"><a className="btn" href="#find">Find me a book <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#lunch">What&apos;s for lunch?</a></p>
              {mode === "3d" && <p className="hint">Scroll, and the recipe cooks itself.</p>}
              <p className="demo">Unofficial demo site</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="card" data-at="1"><h2>Every recipe starts as ink</h2><p>We have over 8,000 titles on the shelves, and new ones come in every week.</p></div>
                <div className="card" data-at="2"><h2>Portobello fills in the rest</h2><p>What looks good on the market stalls helps decide what gets cooked that day.</p></div>
                <div className="card" data-at="3"><h2>Then you get to eat it</h2><p>A different cookbook goes to the kitchen every day. Lunch is served until it runs out.</p></div>
                <div className="card" data-at="4"><h2>One down, 7,999 to go</h2><p>This is what 8,000 cookbooks look like on one wall.</p><a className="btn" href="#find">Find me a book <ArrowRight weight="bold" size={20} /></a></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="From the page to the plate">
            <figure><img src="/flat/ink.webp" width={1100} height={800} loading="lazy" alt="An apple, a lemon and ginger drawn in ink on a recipe page" /><figcaption><h2>Every recipe starts as ink</h2><p>We have over 8,000 titles on the shelves, and new ones come in every week.</p></figcaption></figure>
            <figure><img src="/flat/fruit.webp" width={1100} height={800} loading="lazy" alt="The same apple, lemon and ginger, now real, lying on the page" /><figcaption><h2>Portobello fills in the rest</h2><p>What looks good on the market stalls helps decide what gets cooked that day.</p></figcaption></figure>
            <figure className="full"><img src="/flat/wall.webp" width={1920} height={900} loading="lazy" alt="A wall of 8,000 cookbooks with a small kitchen table in front of it" /><figcaption><h2>8,000 cookbooks on one wall</h2><p>That is about how many we have in the shop.</p></figcaption></figure>
          </section>
        )}

        <section id="find" className="part find">
          <div className="head"><h2>What do you feel like cooking?</h2><p>Tell us, and we&apos;ll send you a list of the books we would buy ourselves.</p></div>
          <Finder />
        </section>

        <section id="lunch" className="part lunch">
          <figure><img src="/flat/cake.webp" width={1200} height={1300} loading="lazy" alt="Ring cake with lemon icing, one slice pulled out, standing on an open cookbook" /></figure>
          <div className="menu">
            <h2>Lunch is whatever we&apos;re testing</h2>
            <p className="lead">The kitchen is tiny and sits right between the bookshelves. Each day it cooks from one of the books on sale, so you can taste the recipe before you buy it.</p>
            <ul><li><b>Tuesday</b><span>Vegetarian</span></li><li><b>Wednesday</b><span>Whatever the book says</span></li><li><b>Thursday</b><span>Whatever the book says</span></li><li><b>Friday</b><span>Fish</span></li></ul>
            <p>From 12 noon until it runs out, with cake after. No booking, just turn up early.</p>
            <p className="acts"><a className="btn" href={tel}>Ring and ask what&apos;s cooking <Phone weight="bold" size={20} /></a></p>
          </div>
        </section>

        <section id="story" className="part story">
          <h2>Started by a nurse who cared about dinner</h2>
          <ol>{YEARS.map(([y, s]) => <li key={y}><b>{y}</b><p>{s}</p></li>)}</ol>
        </section>

        <section id="visit" className="part visit">
          <div className="head"><h2>Follow the smell of baking</h2><p className="open" role="status">{open}</p></div>
          <address>
            <div><h3>4 Blenheim Crescent</h3><p>Notting Hill, London W11 1NN</p><p>Ladbroke Grove station is five minutes away. From Notting Hill Gate it&apos;s a ten minute walk up Portobello Road.</p><p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Books%20for%20Cooks%2C%204%20Blenheim%20Crescent%2C%20London%20W11%201NN">Directions <MapPin weight="bold" size={20} /></a></p></div>
            <div><h3>Tuesday to Saturday</h3><p className="time">10 am to 6 pm</p><p>Closed on Sundays, Mondays and bank holidays, for the last three weeks of August, and for about ten days over Christmas and New Year.</p></div>
            <div><h3>Say hello</h3><p className="tel"><a href={tel}>020 7221 1992</a></p><p><a href={`mailto:${mail}`}>{mail}</a></p></div>
          </address>
          <p className="small foot">An unofficial demo site by Kitebright Studio. Books for Cooks did not order or approve it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

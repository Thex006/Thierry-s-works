"use client";

import { ArrowRight, EnvelopeSimple, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { byId, cards } from "@/lib/cards";
import { ModeSwitch, useMode } from "@/lib/mode";
import painters from "@/lib/painters.json";
import Post from "./Post";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "info@medicigallery.co.uk";
const links = [["#prints", "Art prints"], ["#cards", "Cards"], ["#write", "Write a card"], ["#story", "Our story"], ["#visit", "Visit"]] as const;
const kinds = ["Birthday", "New baby", "Mother's Day", "Father's Day", "Easter", "Christmas", "Charity Christmas cards", "Advent calendars", "Blank art cards", "Notecard packs", "L S Lowry", "Postcards"] as const;
const words = { Birthday: "Happy birthday!\n\nWith love\nfrom all of us", Christmas: "Merry Christmas\nand a happy New Year\n\nWith love\nfrom all of us", "New baby": "Welcome to the world,\nlittle one", "Thank you": "Thank you\nfor everything" } as const;
const story = [["1908", "Philip Lee Warner and Eustace Gurney start the Medici Society, to print great paintings well and sell them as cheaply as they can."], ["1930s", "The first greeting cards come out, and this gallery opens. It's believed to be the oldest greetings card specialist in London."], ["2012", "Best Independent Card Retailer in Central London at the RETA awards."]] as const;
const walk = ["Three hunters come home with their dogs, and only one fox to show for it.", "Down in the valley, everyone else is out on the ice."];
const letter = (subject: string, body: string) => `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Weekdays 9 to 7, weekends 10 to 6, closed on bank holidays. By the clock in London. */
const closed = ["2026-12-25", "2026-12-26", "2026-12-28", "2027-01-01", "2027-03-26", "2027-03-29", "2027-05-03", "2027-05-31", "2027-08-30", "2027-12-27", "2027-12-28"];
function useOpen() {
  const [open, set] = useState<boolean | null>(null);
  useEffect(() => {
    const t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const h = Number(t.hour), late = ["Sat", "Sun"].includes(t.weekday);
    set(!closed.includes(`${t.year}-${t.month}-${t.day}`) && (late ? h >= 10 && h < 18 : h >= 9 && h < 19));
  }, []);
  return open;
}

function Painters() {
  const [q, setQ] = useState(""), [who, setWho] = useState("");
  const found = useMemo(() => { const s = q.trim().toLowerCase(); return s ? painters.filter((p) => p.toLowerCase().includes(s)) : ["Botticelli", "C Monet", "V van Gogh", "J Vermeer", "J M W Turner", "B Morisot", "Raphael", "J Constable", "E Degas", "H Fantin-Latour", "M Cassatt", "F Marc"]; }, [q]);
  const name = found.includes(who) ? who : "";
  return (
    <div className="finder">
      <label htmlFor="painter">Look for a painter</label>
      <div className="search"><MagnifyingGlass size={22} weight="bold" aria-hidden /><input id="painter" type="search" value={q} autoComplete="off" placeholder="Turner, Monet, Lowry" onChange={(e) => setQ(e.target.value)} /></div>
      <p className="small" aria-live="polite">{q.trim() ? (found.length ? `${found.length} of ${painters.length} painters` : "No painter with that name in the list. Ask the gallery, they may still have a print.") : `Some of the ${painters.length} names on the print list`}</p>
      <div className="names">{found.slice(0, 18).map((p) => <button key={p} type="button" aria-pressed={p === name} onClick={() => setWho(p)}>{p}</button>)}</div>
      <a className="btn" href={letter(name ? `Prints by ${name}` : "Art prints", `Hello,\n\nWhich prints do you have${name ? ` by ${name}` : ""}, in which sizes, and what do they cost?\n\nThank you`)}>{name ? `Ask about ${name}` : "Ask about a print"} <EnvelopeSimple weight="bold" size={20} /></a>
    </div>
  );
}

export default function Page() {
  const [open, setOpen] = useState<string | null>(null), [pick, setPick] = useState("gogh"), [day, setDay] = useState<keyof typeof words>("Birthday"), [message, setMessage] = useState<string>(words.Birthday), [many, setMany] = useState("1"), [sealed, setSealed] = useState(false);
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), isOpen = useOpen(), onReady = useCallback(() => setReady(true), []);
  const show = useCallback((id: string | null) => { setOpen(id); if (id) setPick(id); }, []);
  const card = byId(pick)!, up = byId(open);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">The Medici Gallery</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /></div>
      </header>
      <main id="main">
        <div className="track">
        <section className="hero" data-press>
          <div className="room" data-ready={ready || undefined}>
            {mode === "3d" && <Scene open={open} message={message} onPick={show} onReady={onReady} onSlow={fallback} />}
            {mode === "2d" && <Flat open={open} message={message} onPick={show} onReady={onReady} />}
          </div>
          <div className="words">
            <h1>Cards and art prints in South Kensington</h1>
            <p className="lead">Believed to be London&apos;s oldest greetings card specialist. A few steps from the station.</p>
            <p className="acts"><a className="btn" href="#write">Write a card <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#visit">Find the shop</a></p>
            <p className="now" aria-live="polite">{up ? <><strong>{up.title}</strong>, {up.by}, {up.year}</> : mode === "3d" ? "Press a card to open it, or scroll to walk into one." : "Press a card to open it."}</p>
          </div>
          {mode === "3d" && (
            <>
              <div className="sr-only">{cards.map((c) => <button key={c.id} type="button" onClick={() => show(open === c.id ? null : c.id)}>{open === c.id ? "Close" : "Open"} {c.title} by {c.by}</button>)}</div>
              {walk.map((t, i) => <p key={t} className="label" data-at={i + 1}>{i === 0 && <strong>Hunters in the Snow</strong>}{i === 0 && <span className="small">Pieter Bruegel the Elder, 1565</span>}{t}</p>)}
              <div className="hung">
                <h2>Great paintings, printed for your wall</h2>
                <p>Almost {Math.floor(painters.length / 100) * 100 + 100} painters on the print list, from Renaissance altarpieces to the Newlyn School.</p>
                <p className="acts"><a className="btn" href="#prints">Find a painter <ArrowRight weight="bold" size={20} /></a></p>
              </div>
            </>
          )}
        </section>
        </div>

        <section id="prints" className="prints">
          <img src="/pics/venus.webp" width={1280} height={804} loading="lazy" alt="The Birth of Venus by Botticelli: Venus stands on a shell while the winds blow her ashore" />
          <div>
            <h2>Which painter do you love?</h2>
            <p>Art prints from Renaissance altarpieces to the Newlyn School, with children&apos;s prints too.</p>
            <Painters />
          </div>
        </section>

        <section id="cards" className="kinds">
          <div>
            <h2>A card for it, whatever it is</h2>
            <p>A wide range of greeting cards, gifts and stationery, for every season and every kind of person.</p>
          </div>
          <ul>{kinds.map((k) => <li key={k}>{k}</li>)}</ul>
        </section>

        <section id="write" className="write">
          <Post card={card} message={message} sealed={sealed} onOpen={() => setSealed(false)} />
          <form onSubmit={(e) => { e.preventDefault(); setSealed(true); if (innerWidth < 860) e.currentTarget.previousElementSibling?.scrollIntoView({ block: "center" }); const to = letter(`A ${day.toLowerCase()} card with our own words`, `Hello,\n\nCould you make this card for me?\n\nPicture on the front: ${card.title}, ${card.by}\nWords inside:\n\n${message}\n\nHow many: ${many}\n\nHow long does it take, and what does it cost?\n\nName:\nPhone:`); setTimeout(() => { location.href = to; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 2300); }}>
            <h2>Write your own card</h2>
            <fieldset><legend>Picture on the front</legend>
              <div className="fronts">{cards.map((c) => <label key={c.id} title={`${c.title}, ${c.by}`}><input type="radio" name="front" className="sr-only" checked={pick === c.id} onChange={() => setPick(c.id)} /><img src={`/set/${c.id}.webp`} alt={`${c.title} by ${c.by}`} loading="lazy" /></label>)}</div></fieldset>
            <fieldset><legend>What is it for?</legend>
              <div className="chips">{(Object.keys(words) as (keyof typeof words)[]).map((k) => <label key={k} className="chip"><input type="radio" name="day" className="sr-only" checked={day === k} onChange={() => { setDay(k); setMessage(words[k]); }} />{k}</label>)}</div></fieldset>
            <div><label htmlFor="inside">Words inside</label><textarea id="inside" rows={4} maxLength={160} value={message} onChange={(e) => setMessage(e.target.value)} /></div>
            <div className="send"><label htmlFor="many">How many <input id="many" type="number" min={1} max={999} value={many} onChange={(e) => setMany(e.target.value)} /></label><button type="submit" className="btn" disabled={sealed}>Seal it and email it <EnvelopeSimple weight="bold" size={20} /></button></div>
            <p className="small">This opens your own email with everything filled in. Nothing is sent from this page.</p>
          </form>
        </section>

        <section id="story" className="story">
          <h2>Named after the family that paid for the Renaissance</h2>
          <ol>{story.map(([y, t]) => <li key={y}><strong>{y}</strong><p>{t}</p></li>)}</ol>
        </section>

        <section id="visit" className="find">
          <h2>26 Thurloe Street, next to South Kensington station</h2>
          <address>
            <p><span className="small">Open</span><strong>Monday to Friday, 9am to 7pm</strong><strong>Saturday and Sunday, 10am to 6pm</strong><span>Closed on bank holidays.{isOpen !== null && (isOpen ? " Open now." : " Closed now.")}</span></p>
            <p><span className="small">Phone</span><a href="tel:+442075891363">020 7589 1363</a></p>
            <p><span className="small">Email</span><a href={`mailto:${mail}`}>{mail}</a></p>
          </address>
          <p>Leave the station, turn right, and the gallery is a few yards along Thurloe Street, on your right.</p>
          <p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Medici%20Gallery%2C%2026%20Thurloe%20Street%2C%20London%20SW7%202LT">Directions <MapPin weight="bold" size={20} /></a></p>
          <p className="small foot">Unofficial demo, made by Kitebright Studio. The Medici Gallery didn&apos;t order it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const craft = "tel:+442087670036", machine = "tel:+442087674724", mailCraft = "sewingandcraftsuperstore@btinternet.com", mailMachine = "wimbledonsewingmachinecoltd@btinternet.com";
const links = [["#needles", "Find a needle"], ["#shop", "In the shop"], ["#museum", "Museum"], ["#story", "Our story"], ["#visit", "Visit"]] as const;

/** What to sew it with: needle type, size, stitch length in mm, zigzag width in mm, one tip. */
const CLOTHS = [
  { id: "georgette", name: "Chiffon and georgette", needle: "Universal or Microtex", size: "60/8 to 70/10", mm: 2, zig: 0, tip: "Start with a fresh needle. A blunt one snags straight away." },
  { id: "poplin", name: "Cotton and poplin", needle: "Universal", size: "80/12", mm: 2.5, zig: 0, tip: "The everyday setting. If in doubt, start here." },
  { id: "jersey", name: "Jersey and T-shirts", needle: "Jersey, with a ball point", size: "80/12", mm: 2.5, zig: 1, tip: "A narrow zigzag lets the seam stretch with the cloth." },
  { id: "denim", name: "Denim", needle: "Jeans", size: "100/16", mm: 3.5, zig: 0, tip: "Turn the wheel by hand over the thick corners of a hem." },
  { id: "leather", name: "Leather and leatherette", needle: "Leather, with a cutting point", size: "90/14", mm: 4, zig: 0, tip: "Every hole stays, so test on a scrap and don't unpick." },
  { id: "wool", name: "Coat wool", needle: "Universal", size: "90/14", mm: 3, zig: 0, tip: "Press the seam with steam before you judge it." },
  { id: "velvet", name: "Velvet", needle: "Stretch or Universal", size: "80/12", mm: 3, zig: 0, tip: "Sew in the direction of the pile, and hold the layers firmly." },
  { id: "hessian", name: "Hessian", needle: "Universal", size: "100/16", mm: 4, zig: 0, tip: "It frays while you look at it. Leave a wide seam." },
] as const;

const BOLTS = [
  { id: "red", name: "Sewing machines", text: "Brother and Janome for the home, plus the tables, bags and spare parts that go with them.", more: "Ask about a machine", to: machine },
  { id: "teal", name: "Industrial", text: "Machines, needles and spare parts for workrooms and factories, from needle bars to cutting blades.", more: "Talk to the machine team", to: machine },
  { id: "gingham", name: "Fabric", text: "Cotton, lawn, denim, jersey, velvet, tartan, satin, felt, fleece, linings and furnishing cloth.", more: "Ask what's in stock", to: craft },
  { id: "tweed", name: "Wool and knitting", text: "Yarn from Stylecraft, Rico, Wendy and James C Brett, with needles, hooks and patterns.", more: "Ask about a shade", to: craft },
  { id: "yellow", name: "Haberdashery", text: "Thread, zips, buttons, elastic, ribbon, bias binding, Velcro, scissors and bobbins.", more: "Ask for the odd one", to: craft },
  { id: "linen", name: "Craft and books", text: "Embroidery, needlecraft, dress patterns and books, with lamps to see what you're doing.", more: "Call the craft shop", to: craft },
] as const;

const YEARS = [[1946, "Merton Road, Wimbledon"], [1957, "Merton High Street, South Wimbledon"], [1962, "Homefield Road, Wimbledon Village"], [1970, "York Road, Wimbledon"], [1981, "Balham High Road, Tooting Bec"]] as const;

const Mark = () => <svg viewBox="0 0 60 44" aria-hidden="true"><path d="M4 6l13 32L30 9l13 29L56 6" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="10 7" /></svg>;

/** A real seam on the chosen cloth: every stitch as long as it would be, eleven times life size. */
function Seam({ mm, zig }: { mm: number; zig: number }) {
  const px = 11, len = mm * px, n = Math.ceil(700 / len), list = Array.from({ length: n }, (_, i) => { const up = zig ? (i % 2 ? 1 : -1) * zig * px * 0.9 : 0, next = zig ? -up : 0, x = i * len; return [x + 1.5, 70 + up, x + len - 1.5, 70 + next] as const; });
  return (
    <svg className="seam" viewBox="0 0 700 140" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      {list.map(([a, b, c, d], i) => (
        <g key={i} style={{ animationDelay: `${Math.min(i * 34, 1500)}ms` }}>
          <line x1={a} y1={b + 3} x2={c} y2={d + 3} stroke="#000" strokeOpacity=".4" strokeWidth="8" strokeLinecap="round" />
          <line x1={a} y1={b} x2={c} y2={d} stroke="#a50f1b" strokeWidth="7" strokeLinecap="round" />
          <line x1={a + 1} y1={b - 1.4} x2={c - 1} y2={d - 1.4} stroke="#ee5560" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 3" />
          <circle cx={a - 1.5} cy={b + 1} r="3" fill="#000" fillOpacity=".55" />
        </g>
      ))}
    </svg>
  );
}

function Needles() {
  const [at, setAt] = useState(3), c = CLOTHS[at];
  return (
    <div className="finder">
      <div className="swatches" role="group" aria-label="Choose your cloth">
        {CLOTHS.map((k, i) => <button key={k.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}><img src={`/flat/${k.id}.webp`} width={900} height={700} alt="" /><span>{k.name}</span></button>)}
      </div>
      <div className="bench">
        <img key={c.id} src={`/flat/${c.id}.webp`} width={900} height={700} alt={`${c.name}, close up`} />
        <Seam key={`${c.id}s`} mm={c.mm} zig={c.zig} />
        <div className="label" aria-live="polite">
          <h3>{c.name}</h3>
          <dl><div><dt>Needle</dt><dd>{c.needle}</dd></div><div><dt>Size</dt><dd>{c.size}</dd></div><div><dt>Stitch</dt><dd>{c.mm} mm{c.zig ? " zigzag" : ""}</dd></div></dl>
          <p>{c.tip}</p>
        </div>
      </div>
    </div>
  );
}

function Bolts() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="bolts">
      {BOLTS.map((b, i) => (
        <li key={b.id} data-open={i === open || undefined} style={{ backgroundImage: `url(/flat/${b.id === "gingham" ? "denim" : `bolt-${b.id}`}.webp)` }}>
          <h3><button type="button" aria-expanded={i === open} aria-controls={`bolt-${b.id}`} onClick={() => setOpen(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(i); }}>{b.name}</button></h3>
          <div id={`bolt-${b.id}`} className="ticket" inert={i !== open}><p className="name" aria-hidden="true">{b.name}</p><p>{b.text}</p><p><a href={b.to}>{b.more}</a></p></div>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><Mark /><span>Wimbledon Sewing Machine Co</span></a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={craft} aria-label="Call the shop on 020 8767 0036"><Phone weight="bold" size={20} /> <span>020 8767 0036</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Keeping London sewing since 1946</h1>
              <p className="lead">Machines, needles, fabric and wool under one roof in Tooting Bec, with a museum of over 600 old sewing machines upstairs.</p>
              <p className="acts"><a className="btn" href="#needles">Find the right needle <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#museum">See the museum</a></p>
              {mode === "3d" && <p className="hint">Scroll to work the treadle</p>}
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="card" data-at="1"><h2>That&apos;s you, working the treadle</h2><p>Scroll and the wheel turns. Stop, and the machine stops.</p></div>
                <div className="card" data-at="2"><h2>Follow the red thread</h2><p>Off the spool, through the lever and down to the needle.</p></div>
                <div className="card" data-at="3"><h2>Every cloth has its needle</h2><p>We keep them for home machines and for factories.</p></div>
                <div className="card" data-at="4"><h2>One stitch, seen from below</h2><p>A hook catches the thread and carries it right round the bobbin.</p></div>
                <div className="card" data-at="5"><h2>Now put your foot down</h2><p>You are writing something.</p></div>
                <div className="card" data-at="6"><h2>There are over 600 upstairs</h2><p>The London Sewing Machine Museum is right above the shop.</p></div>
                <p className="count" aria-hidden="true"><b>0</b> stitches</p>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="How a stitch is made, in pictures">
            <figure><img src="/flat/needle.webp" width={1100} height={800} loading="lazy" alt="The needle of the old machine sewing red stitches into blue denim" /><figcaption><h2>Every cloth has its needle</h2><p>We keep them for home machines and for factories.</p></figcaption></figure>
            <figure><img src="/flat/hook.webp" width={1100} height={800} loading="lazy" alt="Under the cloth: a steel hook pulls a loop of red thread round the bobbin" /><figcaption><h2>One stitch, seen from below</h2><p>A hook catches the thread and carries it right round the bobbin.</p></figcaption></figure>
            <figure className="full"><img src="/flat/since.webp" width={1920} height={900} loading="lazy" alt="Since 1946, sewn in red thread on blue denim" /></figure>
          </section>
        )}

        <section id="needles" className="part needles">
          <div className="head"><h2>What are you sewing?</h2><p>Pick the cloth and see which needle, which size and how long a stitch. It&apos;s a starting point, so try it on a scrap first.</p></div>
          <Needles />
          <p className="acts"><a className="btn" href={craft}>Ask us about yours <Phone weight="bold" size={20} /></a></p>
        </section>

        <section id="shop" className="part shop">
          <div className="head"><h2>Six shelves, one shop</h2><p>Come in for a button and leave with a machine. It happens.</p></div>
          <Bolts />
        </section>

        <section id="museum" className="part museum">
          <figure><img src="/flat/museum.webp" width={1920} height={1000} loading="lazy" alt="Rows of old treadle sewing machines filling a grand hall, each sewing its own bright cloth" /></figure>
          <div className="text">
            <h2>A museum above the shop</h2>
            <p className="lead">Ray Rushton collected over 600 machines, the oldest from 1829. Entry is free, and donations go to charity.</p>
            <dl>
              <div><dt>Fit for a palace</dt><dd>A machine that belonged to Queen Victoria&apos;s eldest daughter.</dd></div>
              <div><dt>All in wood</dt><dd>One of Barthélemy Thimonnier&apos;s first machines, built in 1829.</dd></div>
              <div><dt>Dad&apos;s shop</dt><dd>T. A. Rushton&apos;s old shop front, rebuilt indoors.</dd></div>
            </dl>
          </div>
          <div className="open"><p><b>Closed for winter</b>Back on Saturday 6 February 2027</p><p><b>Then every month</b>First Saturday, 2pm to 5pm</p><p><b>Good to know</b>It&apos;s up about 40 stairs, with no lift</p></div>
        </section>

        <section id="story" className="part story">
          <div className="head"><h2>Five shops, never far from Wimbledon</h2><p>The family has moved four times since 1946. The last move was in 1981.</p></div>
          <ol className="tape">{YEARS.map(([y, place], i) => <li key={y} style={{ "--from": y - 1946, "--long": (YEARS[i + 1]?.[0] ?? 1996) - y } as React.CSSProperties}><b>{y}</b><span>{place}</span></li>)}</ol>
        </section>

        <section id="visit" className="part visit">
          <h2>The big white building in Tooting Bec</h2>
          <div className="ways">
            <div><h3>The shop</h3><p>300 Balham High Road<br />London SW17 7AA</p><p>300 metres from Tooting Bec station, on the Northern line. Buses 155, 219, 249, 319 and 355.</p><p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Wimbledon%20Sewing%20Machine%20Co%2C%20300%20Balham%20High%20Road%2C%20London%20SW17%207AA">Get directions <MapPin weight="bold" size={20} /></a></p></div>
            <div><h3>Fabric, wool and craft</h3><p><a href={craft}>020 8767 0036</a>, option 2</p><p><a href={`mailto:${mailCraft}`}>Email the craft team <EnvelopeSimple weight="bold" size={20} /></a></p></div>
            <div><h3>Sewing machines</h3><p><a href={machine}>020 8767 4724</a>, option 3</p><p><a href={`mailto:${mailMachine}`}>Email the machine team <EnvelopeSimple weight="bold" size={20} /></a></p></div>
            <div><h3>Christmas break</h3><p>The shop opens again at 9am on Monday 4 January 2027.</p></div>
          </div>
          <p className="small foot">Unofficial demo by Kitebright Studio. Wimbledon Sewing Machine Co Ltd did not order it or approve it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}

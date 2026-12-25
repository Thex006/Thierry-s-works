"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const TEL = "tel:+36302048430", MAIL = "info@sulisi.hu", MAP = "https://www.google.com/maps/search/?api=1&query=Suli%20S%C3%AD%2C%20%C3%81rp%C3%A1d%20fejedelem%20%C3%BAtja%208%2C%20Budapest%201023";
const links = [["#hossz", "Léchossz"], ["#gyerek", "Gyerekbérlet"], ["#szerviz", "Szerviz"], ["#rolunk", "Rólunk"], ["#hol", "Nyitvatartás"]] as const;

/** How much longer or shorter than you the ski should be: beginner, middle, good. Common starting points, not a promise. */
const KINDS = [
  { id: "piste", name: "Pálya", ski: "yellow", wide: 1, plus: [-20, -12, -5], young: [-22, -15, -8], tip: "Rövidebb léccel könnyebb fordulni, hosszabbal nyugodtabb a tempó." },
  { id: "park", name: "Freestyle", ski: "turquoise", wide: 1.12, plus: [-15, -8, -2], young: [-20, -12, -6], tip: "Két végén felhajló léc. Visszafelé is siklik, ezért lehet hosszabb." },
  { id: "classic", name: "Sífutó, klasszikus", ski: "pink", wide: 0.56, plus: [15, 20, 25], young: [5, 10, 15], tip: "Nyomvonalba való. Itt a testsúlyod többet számít, mint a magasságod." },
  { id: "skate", name: "Sífutó, korcsolyázó", ski: "violet", wide: 0.54, plus: [5, 10, 15], young: [0, 5, 10], tip: "Széles, hengerelt pályára, korcsolyázó mozdulattal." },
] as const;
const LEVELS = ["Kezdő vagyok", "Elboldogulok", "Jól síelek"] as const;
const TOP = 215;

function Finder() {
  const [tall, setTall] = useState(172), [kind, setKind] = useState(0), [level, setLevel] = useState(1);
  const k = KINDS[kind], child = tall < 150, mid = Math.min(205, Math.round((tall + (child ? k.young : k.plus)[level]) / 5) * 5), from = Math.max(80, mid - 5), to = Math.max(90, mid + 5);
  const body = `Jó napot!\n\n${k.name} lécet keresek, ${tall} cm magas vagyok. ${LEVELS[level]}.\nA honlapotok szerint ${from}–${to} cm lenne jó. Van ilyen most?\n\nKöszönöm!`;
  return (
    <div className="finder">
      <form className="ask" onSubmit={(e) => e.preventDefault()}>
        <fieldset><legend>Mivel mennél?</legend><div className="picks">{KINDS.map((x, i) => <label key={x.id}><input type="radio" name="kind" checked={i === kind} onChange={() => setKind(i)} /><span>{x.name}</span></label>)}</div></fieldset>
        <div className="tall"><label htmlFor="tall">Milyen magas vagy? <output>{tall} cm</output></label><input id="tall" type="range" min={95} max={200} value={tall} onChange={(e) => setTall(+e.target.value)} /></div>
        <fieldset><legend>Hogy megy?</legend><div className="picks">{LEVELS.map((x, i) => <label key={x}><input type="radio" name="level" checked={i === level} onChange={() => setLevel(i)} /><span>{x}</span></label>)}</div></fieldset>
        <div className="answer" aria-live="polite"><p className="size">{from}–{to} cm</p><p>{k.tip}{child && kind < 2 && to <= 140 ? " Ez a méret belefér a gyerekbérletbe is." : ""}</p></div>
        <p className="acts"><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent(`Léc ${from}–${to} cm, ${k.name.toLowerCase()}`)}&body=${encodeURIComponent(body)}`}><span>Megkérdezem, van-e</span> <EnvelopeSimple weight="bold" size={20} /></a></p>
        <p className="small">Kiindulópont, nem ítélet. A boltban a súlyodat és a tudásodat is megnézzük.</p>
      </form>
      <div className="wall" aria-hidden="true">
        <div className="scale">
          <ol>{[200, 175, 150, 125, 100, 75, 50, 25].map((c) => <li key={c} style={{ bottom: `${(c / TOP) * 100}%` }}>{c}</li>)}</ol>
          <div className="you" style={{ bottom: `${(tall / TOP) * 100}%` }}><span>te, {tall} cm</span></div>
          {[-1, 1].map((s) => <img key={`${k.id}${s}`} src={`/flat/ski-${k.ski}.webp`} width={150} height={1700} alt="" style={{ height: `${(((from + to) / 2) / TOP) * 100}%`, "--wide": k.wide, "--side": s } as React.CSSProperties} />)}
        </div>
      </div>
    </div>
  );
}

/** What the shop charges for service, from its own list. */
const WORK = [
  ["Kis szerviz", "Talpcsiszolás, élezés, wax, polírozás", "7000", "8000", "6000"],
  ["Nagy szerviz", "Ugyanaz, előtte a talp javításával", "10 000+", "12 000+", "8000–9000"],
  ["Waxolás", "Forró wax, hogy újra csússzon", "3000", "4000", ""],
  ["Kötésszerelés", "Új kötés felszerelése", "5000", "5000", ""],
] as const;
const FOR = ["Síléc", "Snowboard", "Gyerekléc 130 cm-ig"] as const;

function Prices() {
  const [who, setWho] = useState(0);
  return (
    <div className="prices">
      <div className="picks" role="group" aria-label="Mit hozol szervizbe?">{FOR.map((x, i) => <button key={x} type="button" aria-pressed={i === who} onClick={() => setWho(i)}><span>{x}</span></button>)}</div>
      <ul aria-live="polite">{WORK.map(([name, what, ...p]) => <li key={name} data-none={!p[who] || undefined}><h3>{name}</h3><p>{what}</p><p className="price">{p[who] ? <><b key={who}>{p[who].replace("+", "")}</b> {p[who].endsWith("+") ? "Ft-tól" : "Ft"}</> : "Kérdezz rá"}</p></li>)}</ul>
    </div>
  );
}

const HOURS = [["Hétfő", "14:00–18:30"], ["Kedd", "14:00–18:30"], ["Szerda", "14:00–18:30"], ["Csütörtök", "14:00–18:30"], ["Péntek", "14:00–18:30"], ["Szombat", "10:00–13:00"], ["Vasárnap", "10:00–13:00"]] as const;
function Hours() {
  const [day, setDay] = useState(-1);
  useEffect(() => { const d = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Europe/Budapest" }).format(new Date()); setDay(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(d)); }, []);
  return <dl className="hours">{HOURS.map(([d, h], i) => <div key={d} data-today={i === day || undefined}><dt>{d}{i === day && <em> (ma)</em>}</dt><dd>{h}</dd></div>)}</dl>;
}

const Mark = () => <svg viewBox="0 0 52 40" aria-hidden="true"><path d="M3 34 25 6l5 7-15 21z" fill="#ff2e7e" /><path d="M20 34 41 6l8 5-17 23z" fill="#ffd21a" /></svg>;

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><Mark /><span>Suli Sí</span></a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label="Hívd a boltot: 06 30 204 84 30"><Phone weight="bold" size={20} /> <span>06 30 204 84 30</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Síkölcsönző az&nbsp;uszodában</h1>
              <p className="lead">35. telünket kezdtük a Császár-Komjádi uszoda épületében. Sí, snowboard és sífutó: kölcsönzés, eladás, szerviz.</p>
              <p className="acts"><a className="btn" href="#hossz"><span>Milyen hosszú léc kell?</span> <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#hol"><span>Mikor vagytok nyitva?</span></a></p>
              {mode === "3d" && <p className="hint">Görgess, és indul a lecsúszás</p>}
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="card" data-at="1"><h2>Rozsda, karcok, száraz talp</h2><p>Így jön vissza egy léc egy kemény hétvége után.</p></div>
                <div className="card" data-at="2"><h2>Minden kölcsönzés előtt élezünk</h2><p>Hogy az él a jeges pályán is fogjon.</p></div>
                <div className="card" data-at="3"><h2>Aztán jön a forró wax</h2><p>A talp beszívja, és újra csúszik.</p></div>
                <div className="card" data-at="4"><h2>St. Moritzból hozzuk</h2><p>Sok lécünk onnan és a környékéről jön. Ez itt az igazi hegy St. Moritz fölött.</p></div>
                <div className="card" data-at="5"><h2>Apa és fia, egy nyomon</h2><p>Kettőnknek együtt több mint 60 év tapasztalata van.</p></div>
                <div className="card" data-at="6"><h2>Ez már a 35. telünk</h2><p>Iskolai sítáborokkal kezdtük, innen a nevünk.</p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Egy léc útja, képekben">
            <figure><img src="/flat/grind.webp" width={1100} height={760} loading="lazy" alt="Szikrák szállnak, ahogy a kopott síléc éle újra fényes lesz" /><figcaption><h2>Minden kölcsönzés előtt élezünk</h2><p>Hogy az él a jeges pályán is fogjon.</p></figcaption></figure>
            <figure><img src="/flat/ride.webp" width={1100} height={760} loading="lazy" alt="Két síléc orra a friss hóban, előttük egymást keresztező nyomok" /><figcaption><h2>Apa és fia, egy nyomon</h2><p>Kettőnknek együtt több mint 60 év tapasztalata van.</p></figcaption></figure>
          </section>
        )}

        <section id="hossz" className="part length">
          <div className="head"><h2>Milyen hosszú léc kell?</h2><p>Három kérdés, és tudod, mit kérj a pultnál.</p></div>
          <Finder />
        </section>

        <section id="gyerek" className="part kids">
          <div className="text"><h2>Egész télre a gyereknek</h2><p className="lead">Sícipő, léc és bot az egész szezonra, egyetlen árért.</p><p><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent("Gyerekbérlet az egész szezonra")}&body=${encodeURIComponent("Jó napot!\n\nEgész szezonra szeretnék gyereknek felszerelést.\nMagasság: \nCipőméret: \nSíelt már: \n\nKöszönöm!")}`}><span>Kérem a gyerekbérletet</span> <EnvelopeSimple weight="bold" size={20} /></a></p><p className="small">Lécek 140 cm hosszig. Ár a 2025/26-os lista szerint, a frisset kérdezd meg a boltban.</p></div>
          <p className="big"><b>40 000 Ft</b><span>egy egész szezon</span></p>
        </section>

        <section id="szerviz" className="part service">
          <div className="head"><h2>Hozd be, mielőtt elindulsz</h2><p>A saját lécedet is élezzük, waxoljuk, megjavítjuk.</p></div>
          <Prices />
          <p className="also">Ezt is: csatok cseréje, bot rövidítése, kötések és alátétek, sífutócipő, ragasztás. Conform&apos;able talpbetét a lábadra formázva, 20 000 Ft-tól.</p>
        </section>

        <section id="rolunk" className="part about-us">
          <figure><img src="/flat/lake.webp" width={1920} height={1000} loading="lazy" alt="Hatalmas 35-ös szám síelőnyomokból egy befagyott tó haván, körben erdős hegyek" /></figure>
          <div className="text">
            <h2>A Fülöp család, apa és fia</h2>
            <p className="lead">Az első teleken iskolai sítáborokat vittünk. A név megmaradt. Ma az uszoda épületében adunk lécet, és a 35. szezont kezdtük.</p>
            <dl>
              <div><dt>Előbb próbáld ki</dt><dd>Amit megvennél, azzal előtte síelhetsz is.</dd></div>
              <div><dt>Sífutó is</dt><dd>Klasszikus, korcsolyázó és túraléc. Az ország egyik legismertebb sífutóboltja vagyunk.</dd></div>
              <div><dt>Síelők a pult mögött</dt><dd>Oktatók, versenyzők, régi síelők segítenek választani.</dd></div>
            </dl>
          </div>
        </section>

        <section id="hol" className="part visit">
          <h2>Jó helyen jársz: az uszodában</h2>
          <div className="ways">
            <div><h3>Nyitvatartás</h3><Hours /><p className="small">Ünnepnapokon előbb hívj fel.</p></div>
            <div><h3>Császár-Komjádi uszoda</h3><p>1023 Budapest,<br />Árpád fejedelem útja 8.</p><p>Fürdőruha nem kell.</p><p><a className="btn" href={MAP}><span>Útvonal</span> <MapPin weight="bold" size={20} /></a></p></div>
            <div><h3>Kérdésed van?</h3><p><a href={TEL}>06 30 204 84 30</a><br />Nyitvatartási időben vesszük fel.</p><p><a href={`mailto:${MAIL}`}>{MAIL}</a></p></div>
          </div>
          <p className="small foot">Nem hivatalos bemutató, a Kitebright Studio készítette. A Suli Sí Bt. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">Erről a bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}

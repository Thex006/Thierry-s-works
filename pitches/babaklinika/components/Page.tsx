"use client";

import { ArrowRight, EnvelopeSimple, MapPin } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { parts, type Hurts } from "@/lib/set";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "babaklinika@gmail.com";
const links = [["#gyogyitunk", "Kit gyógyítunk"], ["#tortenet", "Történetünk"], ["#korlap", "Kórlap"], ["#kapcsolat", "Kapcsolat"]] as const;
const who = ["Maci", "Plüssállat", "Baba", "Síró vagy járó baba"] as const;
const story = [
  ["1947", "Államosítják a dédszülők Károly körúti üzletét, babajavító szövetkezet lesz belőle."],
  ["1957", "A nagymama kibérli a Múzeum körúti boltot, és megnyitja a Babaklinikát."],
  ["1982", "Berényi Zsuzsa folytatja a munkát."],
  ["1989", "Barta Judit is beáll a műhelybe. Ma ő viszi tovább, harmadik nemzedékként."],
  ["2014", "Megújul az üzlet. A százéves Singer varrógép marad."],
] as const;

/** Weekdays 10:00 to 17:30, by the clock in Budapest. */
function useOpen() {
  const [open, set] = useState<boolean | null>(null);
  useEffect(() => {
    const t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const m = Number(t.hour) * 60 + Number(t.minute);
    set(!["Sat", "Sun"].includes(t.weekday) && m >= 600 && m < 1050);
  }, []);
  return open;
}

const list = (hurts: Hurts) => parts.filter((p) => hurts.includes(p.id)).map((p) => p.name).join(", ");

function Chart({ hurts, toggle }: { hurts: Hurts; toggle: (id: string) => void }) {
  const [kind, setKind] = useState<string>(who[0]), [name, setName] = useState(""), [what, setWhat] = useState("");
  const pain = list(hurts), subject = `Kórlap: ${name || kind}`;
  const letter = `Kedves Babaklinika!\n\nBeteget szeretnék vinni.\n\nKi ő: ${kind}${name ? `, a neve ${name}` : ""}\nHol fáj: ${pain || "nem tudom"}\nMi történt: ${what || "-"}\n\nMeg tudják gyógyítani? Mikor vihetem be?\n\nNév:\nTelefon:`;
  return (
    <form className="chart" onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter)}`; }}>
      <fieldset><legend>Ki a beteg?</legend>
        <div className="chips">{who.map((k) => <label key={k} className="chip"><input type="radio" name="ki" className="sr-only" checked={kind === k} onChange={() => setKind(k)} />{k}</label>)}</div></fieldset>
      <div><label htmlFor="nev">Hogy hívják?</label><input id="nev" value={name} maxLength={40} autoComplete="off" onChange={(e) => setName(e.target.value)} /></div>
      <fieldset><legend>Hol fáj?</legend>
        <div className="chips">{parts.map((p) => <label key={p.id} className="chip"><input type="checkbox" className="sr-only" checked={hurts.includes(p.id)} onChange={() => toggle(p.id)} />{p.name}</label>)}</div></fieldset>
      <div><label htmlFor="mi">Mi történt?</label><textarea id="mi" rows={3} maxLength={600} value={what} onChange={(e) => setWhat(e.target.value)} /></div>
      <div className="send"><button type="submit" className="btn">E-mail megírása <EnvelopeSimple weight="bold" size={20} /></button>
        <p className="small">A saját levelezője nyílik meg a kész levéllel. Fotót ott tud hozzátenni. Innen semmi nem megy el.</p></div>
    </form>
  );
}

export default function Page() {
  const [hurts, set] = useState<Hurts>([]), [ready, setReady] = useState(false), { mode, fallback } = useMode(), open = useOpen(), onReady = useCallback(() => setReady(true), []);
  const press = useCallback((id: string) => set((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id])), []);
  const pain = list(hurts);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Babaklinika</a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="#korlap">Kórlapot írok</a></div>
      </header>
      <main id="main">
        <section className="hero" data-press>
          <div className="bed" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
            {mode === "3d" && <Scene hurts={hurts} onPress={press} onReady={onReady} onSlow={fallback} />}
            {mode === "2d" && <Flat hurts={hurts} onPress={press} onReady={onReady} />}
          </div>
          <div className="words">
            <h1>Itt meggyógyul a&nbsp;kedvence</h1>
            <p className="lead">Babát, macit és plüsst javítunk a&nbsp;Múzeum körúton, 1957 óta.</p>
            <p className="acts"><a className="btn" href="#korlap">Kórlapot írok <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#kapcsolat">Hol vagyunk</a></p>
            <p className="pain" aria-live="polite">{pain ? <>Itt fáj: <strong>{pain}</strong></> : "Nyomja meg a macit ott, ahol fáj."}</p>
            <p className="demo">Nem hivatalos bemutató</p>
          </div>
        </section>

        <section id="gyogyitunk" className="ward">
          <img src="/pics/doll.webp" width={900} height={1294} loading="lazy" alt="Régi, szőke francia porcelánbaba csipkés ruhában" />
          <div>
            <h2>Kit hozhat be?</h2>
            <dl>
              <div><dt>Macit, nyuszit, bármilyen plüsst</dt><dd>Leszakadt fül, hiányzó szem, kifeslett varrás: hozza be, és megnézzük.</dd></div>
              <div><dt>Régi babát</dt><dd>A legidősebb páciensünk az 1890-es években született.</dd></div>
              <div><dt>Síró és járó babát</dt><dd>Az elemes, modern babákat is megjavítjuk.</dd></div>
            </dl>
            <p>Új babát is talál nálunk, a Götz babáit áruljuk.</p>
          </div>
        </section>

        <section id="tortenet" className="story">
          <div>
            <h2>Három nemzedék, egy műhely</h2>
            <ol>{story.map(([y, t]) => <li key={y}><strong>{y}</strong><span>{t}</span></li>)}</ol>
          </div>
          <img src="/pics/singer.webp" width={1280} height={960} loading="lazy" alt="Régi, fekete Singer varrógép arany díszítéssel, fehér cérnával" />
        </section>

        <section id="korlap" className="sheet">
          <div className="paper">
            <h2>Kórlap</h2>
            <Chart hurts={hurts} toggle={press} />
          </div>
        </section>

        <section id="kapcsolat" className="find">
          <h2>Múzeum körút 5., az Astoriánál</h2>
          <address>
            <p><span className="small">Nyitva</span><strong>Hétköznap 10:00 és 17:30 között</strong>{open !== null && <span>{open ? "Most nyitva vagyunk." : "Most zárva vagyunk."}</span>}</p>
            <p><span className="small">Telefon</span><a href="tel:+3612672445">+36 1 267 2445</a><a href="tel:+36203219963">+36 20 321 9963</a></p>
            <p><span className="small">E-mail</span><a href={`mailto:${mail}`}>{mail}</a></p>
          </address>
          <p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=Babaklinika%2C%20Budapest%2C%20M%C3%BAzeum%20k%C3%B6r%C3%BAt%205">Útvonal <MapPin weight="bold" size={20} /></a></p>
          <p className="small foot">Nem hivatalos bemutató. A Kitebright Studio készítette, a Babaklinika nem rendelte meg. <a href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}

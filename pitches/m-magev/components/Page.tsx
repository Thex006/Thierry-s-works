"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "magevtech@gmail.com", tel = "tel:+3642462204", mobile = "tel:+36209733979";
const links = [["#gepek", "Gépek"], ["#alkatreszek", "Alkatrészek"], ["#muhely", "Műhely"], ["#kapcsolat", "Kapcsolat"]] as const;

const MACHINES = [
  ["Esztergák", ["E400", "EU400", "EU500", "EU630", "E3N", "EE630", "EE800", "MVE 280", "MVE 340", "EAN 170", "EAN 340"]],
  ["Fúrógépek", ["RF 3", "RF 22", "RF 31", "RF 50", "RF 51", "RFH 100"]],
  ["Marógépek", ["UF", "VF"]],
  ["Köszörűk", ["TOS síkköszörű", "TOS palástköszörű"]],
  ["Élhajlítók", ["GÉFI LE 50", "GÉFI LE 100", "GÉFI GE 50", "GÉFI GE 100"]],
  ["Lemezollók", ["DLB DIGÉP"]],
] as const;
const JOBS = ["Teljes felújítás", "Javítás", "Alkatrész kell", "Felújított gépet vennék"] as const;

const Mark = () => <svg viewBox="0 0 64 52" aria-hidden="true"><path d="M32 3 60 26 32 49 4 26Z" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M21 36V17l11 13 11-13v19" fill="none" stroke="currentColor" strokeWidth="5" /></svg>;

/** Letters knocked into the metal one by one, never quite straight. */
function Punched({ text }: { text: string }) {
  return <span className="punched">{[...text].map((c, i) => { const h = Math.sin((i + 1) * 91.7 + c.charCodeAt(0) * 13.1) * 43758.5, r = h - Math.floor(h); return <i key={`${i}${c}`} style={{ rotate: `${(r - 0.5) * 7}deg`, translate: `0 ${(((r * 7) % 1) - 0.5) * 0.09}em` }}>{c === " " ? "\u00a0" : c}</i>; })}</span>;
}

/** The request: whatever is typed gets punched into the plate, and the button writes the email. */
function Request({ type, setType }: { type: string; setType: (t: string) => void }) {
  const [year, setYear] = useState(""), [job, setJob] = useState<string>(JOBS[0]), [fault, setFault] = useState("");
  const body = `Tisztelt M-Magév!\n\nÉrdeklődni szeretnék.\n\nGép típusa: ${type || "-"}\nGyártási év: ${year || "-"}\nMiről van szó: ${job}\n${fault ? `\n${fault}\n` : ""}\nNév:\nTelefon:`;
  return (
    <div className="request">
      <form onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${mail}?subject=${encodeURIComponent(`${job}${type ? `: ${type}` : ""}`)}&body=${encodeURIComponent(body)}`; }}>
        <label className="wide">Gép típusa<input value={type} maxLength={18} onChange={(e) => setType(e.target.value)} list="types" placeholder="pl. E400" /></label>
        <label>Gyártási év<input value={year} inputMode="numeric" maxLength={4} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} placeholder="1978" /></label>
        <datalist id="types">{MACHINES.flatMap(([, l]) => l).map((m) => <option key={m} value={m} />)}</datalist>
        <fieldset><legend>Miről van szó?</legend>{JOBS.map((j) => <label key={j} className="pick"><input type="radio" name="job" className="sr-only" checked={job === j} onChange={() => setJob(j)} />{j}</label>)}</fieldset>
        <label className="all">Mit csinál, vagy mit nem csinál a gép?<textarea value={fault} rows={3} maxLength={600} onChange={(e) => setFault(e.target.value)} placeholder="Kattog a hajtómű, és nem tartja a méretet" /></label>
        <p className="acts all"><button type="submit" className="btn">Megírom e-mailben <EnvelopeSimple weight="bold" size={20} /></button><a className="btn ghost" href={tel}>Inkább telefonálok <Phone weight="bold" size={20} /></a></p>
        <p className="small all">A gomb a saját levelezőjét nyitja meg, a kész levéllel.</p>
      </form>
      <div className="plate" aria-hidden="true">
        <div className="band"><Mark /><p><b>M-Magév</b>Nyíregyháza, Szikla utca 2.</p></div>
        <dl><div><dt>Típus</dt><dd><Punched text={type || "?"} /></dd></div><div><dt>Gyártási év</dt><dd><Punched text={year || "????"} /></dd></div><div className="full"><dt>Munka</dt><dd><Punched text={job} /></dd></div></dl>
        <span className="rivet" /><span className="rivet" /><span className="rivet" /><span className="rivet" />
      </div>
    </div>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), [type, setType] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main"><Mark />M-Magév</a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={tel} aria-label="Hívás: 42 462 204"><Phone weight="bold" size={20} /> <span>+36 42 462 204</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>Nem öreg. Csak felújításra vár.</h1>
              <p className="lead">Hagyományos és CNC szerszámgépeket újítunk fel és javítunk Nyíregyházán, 1990 óta. A hiányzó alkatrészt is legyártjuk hozzájuk.</p>
              <p className="acts"><a className="btn" href="#ajanlat">Ajánlatot kérek <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#gepek">Milyen gépeket?</a></p>
              {mode === "3d" && <p className="hint">Görgessen, és szétszedjük.</p>}
              <p className="demo">Nem hivatalos bemutató oldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="card" data-at="1"><h2>Szétszedjük az utolsó csavarig</h2><p>Ez a fúrógép 139 darabból áll. Mindegyikről ki kell derülnie, jó-e még.</p></div>
                <div className="card" data-at="2"><h2>Ami elkopott, azt legyártjuk</h2><p>Fogaskereket bármilyen géptípushoz készítünk, edzve és köszörülve.</p></div>
                <div className="card" data-at="3"><h2>Jöhet az új élete</h2><p>A cél mindig ugyanaz: az új gép paraméterei.</p></div>
                <div className="card" data-at="4"><h2>1 év teljes körű garancia</h2><p>Ezt adjuk a teljesen felújított gépekre.</p></div>
                <div className="card" data-at="5"><h2>És megy vissza dolgozni</h2></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Egy felújítás képekben">
            <figure className="full"><img src="/flat/apart.webp" width={1920} height={900} loading="lazy" alt="A régi fúrógép minden alkatrésze a levegőben lebeg a csarnokban" /><figcaption><h2>Szétszedjük az utolsó csavarig</h2><p>Ez a fúrógép 139 darabból áll. Mindegyikről ki kell derülnie, jó-e még.</p></figcaption></figure>
            <figure><img src="/flat/hot.webp" width={1100} height={800} loading="lazy" alt="Izzó fogaskerék edzés közben" /><figcaption><h2>Ami elkopott, azt legyártjuk</h2><p>Fogaskereket bármilyen géptípushoz készítünk, edzve és köszörülve.</p></figcaption></figure>
            <figure><img src="/flat/drill.webp" width={1100} height={800} loading="lazy" alt="A felújított gép fúrója acéltömböt fúr, a forgács csavarodik" /><figcaption><h2>És megy vissza dolgozni</h2><p>A teljesen felújított gépekre 1 év teljes körű garanciát adunk.</p></figcaption></figure>
          </section>
        )}

        <section id="ajanlat" className="part ask">
          <div className="head"><h2>Írja fel a gépet az adattáblára</h2><p>Típus, évjárat, mi a baja. Ennyiből már el tudunk indulni.</p></div>
          <Request type={type} setType={setType} />
        </section>

        <section id="gepek" className="part machines">
          <div className="head"><h2>Ezeket a gépeket ismerjük a legjobban</h2><p>Válassza ki a sajátját, és rákerül az adattáblára. Más típussal is kereshet minket, egyedi gépet is építünk.</p></div>
          <ul>{MACHINES.map(([kind, list]) => <li key={kind}><h3>{kind}</h3><p>{list.map((m) => <button key={m} type="button" aria-pressed={type === m} onClick={() => { setType(m); document.getElementById("ajanlat")?.scrollIntoView(); }}>{m}</button>)}</p></li>)}</ul>
        </section>

        <section id="alkatreszek" className="part spares">
          <figure><img src="/flat/gear.webp" width={1200} height={1300} loading="lazy" alt="Köszörült fogaskerék és köszörűkorong, szikraesővel" /></figure>
          <div className="text">
            <h2>Alkatrész rajz vagy minta alapján</h2>
            <p className="lead">Nem kell, hogy meglegyen a rajza. Hozza be a kopott darabot, és arról is elkészítjük.</p>
            <dl>
              <div><dt>Fogaskerekek</dt><dd>Bármilyen géptípushoz, edzett és köszörült kivitelben.</dd></div>
              <div><dt>Tengelykapcsolók</dt><dd>Mechanikus és elektromágneses, például FOV 10, ERD 10 és ERD 16.</dd></div>
              <div><dt>Lamellák</dt><dd>Szinterezett, ferodolos és acél lamellák a tengelykapcsolókhoz.</dd></div>
              <div><dt>Raktárról</dt><dd>E-400, EU-400, E3N, EE500, EE630 és EE800 esztergához, RF sugárfúróhoz, UF és VF marógéphez.</dd></div>
            </dl>
          </div>
        </section>

        <section id="muhely" className="part shop">
          <figure><img src="/flat/done.webp" width={1920} height={1000} loading="lazy" alt="A felújított, frissen festett fúrógép egy világos gépcsarnokban" /></figure>
          <div className="text"><h2>Közel 1000 négyzetméter, saját daruval</h2><p className="lead">Nagy gép is befér hozzánk. A keresett típusokból felújított gépeket is tartunk, amelyeket azonnal el lehet vinni.</p></div>
          <ol><li><b>1990</b>óta dolgozunk szerszámgépekkel</li><li><b>1 év</b>teljes körű garancia a teljes felújításra</li><li><b>Hagyományos</b>és CNC gépek egy helyen</li></ol>
        </section>

        <section id="kapcsolat" className="part visit">
          <h2>Mondja el, melyik gép áll</h2>
          <p className="phones"><a href={tel}>+36 42 462 204</a><a href={mobile}>+36 20 973 3979</a></p>
          <address>
            <div><h3>Műhely</h3><p>4400 Nyíregyháza, Szikla utca 2.</p><p><a className="btn" href="https://www.google.com/maps/search/?api=1&query=4400%20Ny%C3%ADregyh%C3%A1za%2C%20Szikla%20utca%202.">Útvonal <MapPin weight="bold" size={20} /></a></p></div>
            <div><h3>E-mail</h3><p><a href={`mailto:${mail}`}>{mail}</a></p></div>
            <div><h3>Mielőtt elindul</h3><p>Telefonáljon ide, és megbeszéljük, mikor hozhatja a gépet vagy a mintadarabot.</p></div>
          </address>
          <p className="small foot">Nem hivatalos bemutató oldal a Kitebright Studiótól. Az M-Magév nem rendelte meg, és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}

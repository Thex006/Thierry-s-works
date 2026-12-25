"use client";

import { ArrowRight, EnvelopeSimple, MapPin, Phone, Plus, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { GOODS, hu, KINDS, LENGTHS, METRIC, WOOD, type Kind } from "@/lib/sizes";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mails = ["csavarbolt@tempero.hu", "felkacsavar55@gmail.com"], map = "https://www.google.com/maps/search/?api=1&query=1136%20Budapest%2C%20Felka%20utca%203";
const links = [["#kinalat", "Kínálat"], ["#meret", "Méretmérő"], ["#bolt", "Bolt"]] as const;
type Item = { id: number; name: string; size: string; n: number };

/** Hungarian public holidays, with the ones that move with Easter. */
function holiday(y: number, m: number, d: number) {
  if (["1-1", "3-15", "5-1", "8-20", "10-23", "11-1", "12-24", "12-25", "12-26"].includes(`${m}-${d}`)) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, k = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  const off = (Date.UTC(y, m - 1, d) - Date.UTC(y, Math.floor(k / 31) - 1, (k % 31) + 1)) / 864e5;
  return off === -2 || off === 1 || off === 50;
}
/** Open or closed, by the clock in Budapest: weekdays 7 to 15. */
function openAt(now: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, Number(x.value)])), h = p.hour + p.minute / 60;
  const works = (i: number) => { const t = new Date(Date.UTC(p.year, p.month - 1, p.day + i)); return t.getUTCDay() % 6 !== 0 && !holiday(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); };
  if (works(0) && h >= 7 && h < 15) return "Most nyitva, 15:00-ig";
  let i = h < 7 ? 0 : 1; while (!works(i)) i++;
  const day = i === 0 ? "ma" : i === 1 ? "holnap" : ["vasárnap", "hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton"][new Date(Date.UTC(p.year, p.month - 1, p.day + i)).getUTCDay()];
  return `Most zárva, ${day} 7:00-kor nyit`;
}
function useOpen() {
  const [now, set] = useState("");
  useEffect(() => { const tick = () => set(openAt(new Date())); tick(); const t = setInterval(tick, 30000); return () => clearInterval(t); }, []);
  return now;
}

/** The screw in its true size on this screen. */
function Drawing({ kind, d, head, k, len, p, mm }: { kind: Kind; d: number; head: number; k: number; len: number; p: number; mm: number }) {
  const w = Math.max(head, d) + 4, top = kind === "wood" ? 0 : k, h = top + len + 2, rows = Math.max(1, Math.floor(len / p)), r = d / 2, core = kind === "wood" ? r * 0.64 : r - p * 0.55, tip = kind === "wood" ? d * 1.6 : 0, neck = kind === "wood" ? r * 1.2 : 0;
  let left = "", right = "";
  for (let i = 0; i < rows; i++) {
    const y0 = top + neck + i * p, y1 = y0 + p, fade = (y: number) => (tip && y > top + len - tip ? Math.max(0.02, (top + len - y) / tip) : 1); if (y1 > top + len + 0.01) break;
    right += ` L${core * fade(y0)} ${y0} L${r * fade(y0 + p * 0.6)} ${y0 + p * 0.6} L${core * fade(y1)} ${y1}`; left = ` L${-core * fade(y1)} ${y1} L${-r * fade(y0 + p * 0.1 + p * 0.6 - p / 2)} ${y0 + p * 0.2} L${-core * fade(y0)} ${y0}` + left;
  }
  return (
    <svg className="screw" width={w * mm} height={h * mm} viewBox={`${-w / 2} -1 ${w} ${h}`} role="img" aria-label={`${KINDS[kind].list}, ${hu(d)} mm vastag, ${len} mm hosszú, valódi méretben`}>
      <path d={`M${core} ${top}${right} L${tip ? 0 : core} ${top + len} L${tip ? 0 : -core} ${top + len}${left} Z`} className="cut" />
      {kind === "wood" ? <path d={`M${-head / 2} 0 H${head / 2} L${core} ${neck + r * 0.4} H${-core} Z`} className="body" /> : <rect x={-head / 2} y={0} width={head} height={k} rx={kind === "hex" ? 0.4 : 0.6} className="body" />}
      {kind === "hex" && <path d={`M${-head / 4} 0.2 V${k} M${head / 4} 0.2 V${k}`} className="edge" />}
    </svg>
  );
}

function Measure({ add }: { add: (name: string, size: string) => void }) {
  const [mm, setMm] = useState(3.78), [kind, setKind] = useState<Kind>("hex"), [m, setM] = useState<keyof typeof METRIC>("M8"), [w, setW] = useState<keyof typeof WOOD>("4"), [len, setLen] = useState(40), [tall, setTall] = useState(false), [done, setDone] = useState("");
  useEffect(() => { const q = matchMedia("(max-width: 859px)"), on = () => { setTall(q.matches); setMm(q.matches ? 6.1 : 3.78); }; on(); q.addEventListener("change", on); return () => q.removeEventListener("change", on); }, []);
  const wood = kind === "wood", a = METRIC[m], b = WOOD[w], size = wood ? `${w} × ${len} mm` : `${m} × ${len} mm`, card = tall ? [53.98, 85.6] : [85.6, 53.98];
  const facts = wood ? [["Bit", b.bit], ["Fejátmérő", `kb. ${b.head} mm`], ["Előfúrás puhafába", `kb. ${hu(b.start)} mm`]] : [[kind === "hex" ? "Villáskulcs" : "Imbuszkulcs", `${hu(kind === "hex" ? a.key : a.allen)} mm`], ["Átmenő furat", `${hu(a.pass)} mm`], ["Furat menetfúráshoz", `${hu(a.tap)} mm`]];
  return (
    <div className="gauge">
      <div className="step">
        <h3>1. Állítsa be a képernyőt</h3>
        <p>Tegyen egy bankkártyát a keretre, és húzza a csúszkát, amíg pont akkora nem lesz.</p>
        <div className="card" style={{ width: card[0] * mm, height: card[1] * mm, borderRadius: 3.18 * mm }}><span>Bankkártya helye</span></div>
        <label className="slide">Méretarány<input type="range" min={2.8} max={8} step={0.01} value={mm} onChange={(e) => setMm(Number(e.target.value))} aria-valuetext={`A kártya ${Math.round(85.6 * mm)} képpont széles`} /></label>
      </div>
      <div className="step">
        <h3>2. Tartsa mellé a csavart</h3>
        <fieldset><legend className="sr-only">Fajta</legend><div className="chips">{(Object.keys(KINDS) as Kind[]).map((k) => <label key={k} className="chip"><input type="radio" name="kind" className="sr-only" checked={k === kind} onChange={() => setKind(k)} />{KINDS[k].name}</label>)}</div></fieldset>
        <fieldset><legend>Vastagság</legend><div className="chips tight">{wood ? (Object.keys(WOOD) as (keyof typeof WOOD)[]).map((k) => <label key={k} className="chip"><input type="radio" name="d" className="sr-only" checked={k === w} onChange={() => setW(k)} />{k}</label>) : (Object.keys(METRIC) as (keyof typeof METRIC)[]).map((k) => <label key={k} className="chip"><input type="radio" name="d" className="sr-only" checked={k === m} onChange={() => setM(k)} />{k}</label>)}</div></fieldset>
        <label className="slide">Hossz: {len} mm<input type="range" min={0} max={LENGTHS.length - 1} value={LENGTHS.indexOf(len)} onChange={(e) => setLen(LENGTHS[Number(e.target.value)])} aria-valuetext={`${len} milliméter`} /></label>
        <div className="answer" aria-live="polite"><p className="big">{size}</p><dl>{facts.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl></div>
        <button type="button" className="btn" onClick={() => { add(KINDS[kind].list, size); setDone(`${KINDS[kind].list}, ${size}: rajta van a listán.`); }}>Felírom a listára <Plus weight="bold" size={20} /></button>
        <p className="small" role="status">{done || "A hosszt a fej alatt mérjük, a süllyesztett fejűnél a fejjel együtt."}</p>
      </div>
      <div className="stand"><Drawing kind={kind} d={wood ? b.d : a.d} head={wood ? b.head : kind === "hex" ? a.key : a.d * 1.6} k={wood ? 0 : kind === "hex" ? a.k : a.d} len={len} p={wood ? b.p : a.p} mm={mm} /></div>
    </div>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), [list, setList] = useState<Item[]>([]), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []), open = useOpen();
  const add = (name: string, size = "") => setList((l) => (l.some((i) => i.name === name && i.size === size) ? l : [...l, { id: Date.now() + Math.random(), name, size, n: 10 }]));
  const edit = (id: number, to: Partial<Item>) => setList((l) => l.map((i) => (i.id === id ? { ...i, ...to } : i)));
  const letter = `Tisztelt Felka-Csavar!\n\nEzekre lenne szükségem:\n\n${list.map((i) => `- ${i.name}${i.size ? `, ${i.size}` : ""}: ${i.n} db`).join("\n")}\n\nMegvan mind? Mennyibe kerül?\n\nNév:\nTelefon:`;
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Felka-Csavar</a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="tel:+3612390693" aria-label="Hívás: 06 1 239 0693"><Phone weight="bold" size={20} /> <span>06 1 239 0693</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1><span>Kis csavar,</span> <span>nagy tartás</span></h1>
              <p className="lead">Csavarok, anyák, alátétek, tiplik és fúrók Budapesten, a Felka utcában. Kis- és nagykereskedés.</p>
              <p className="acts"><a className="btn" href="#kinalat">Mi kell? <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#meret">Megmérem a csavart</a></p>
              {mode === "3d" && <p className="hint">Görgessen, és behajtjuk.</p>}
              <p className="demo">Nem hivatalos bemutató oldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="sign" data-at="1"><h2>Minden menet fog</h2><p>Fordulatonként közel három milliméter. Hat centihez nagyjából húsz fordulat kell.</p></div>
                <div className="sign" data-at="2"><h2>És ha egyetlen csavar sem volna?</h2><p>Csak a két kőpillér állna a Dunában.</p></div>
                <div className="sign" data-at="3"><h2>Akkor összerakjuk darabonként</h2><p>Csavar, anya, alátét. Mindegyiknek megvan a helye.</p></div>
                <div className="sign" data-at="4"><h2>Az utolsó is a helyére került</h2><p>Önnél is hiányzik egy? Mérje le a képernyőn, és írja meg, mi kell.</p><a className="btn" href="#meret">Megmérem a csavart</a></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Mire jó egy csavar">
            <figure><img src="/flat/wood.webp" width={1280} height={720} loading="lazy" alt="Sárgára horganyzott pozdorjacsavar a kettévágott fában" /><figcaption><h2>Minden menet fog</h2><p>Fordulatonként közel három milliméter. Hat centihez nagyjából húsz fordulat kell.</p></figcaption></figure>
            <figure><img src="/flat/storm.webp" width={1280} height={720} loading="lazy" alt="Csavarok és anyák kavarognak alkonyatkor a Duna fölött, és összerakják a hidat" /><figcaption><h2>És ha egyetlen csavar sem volna?</h2><p>Csak a két kőpillér állna a Dunában.</p></figcaption></figure>
            <figure><img src="/set/bridge.webp" width={2560} height={1200} loading="lazy" alt="A Szabadság híd naplementében" /><figcaption><h2>Az utolsó is a helyére került</h2><p>Önnél is hiányzik egy? Mérje le a képernyőn, és írja meg, mi kell.</p></figcaption></figure>
          </section>
        )}

        <section id="kinalat" className="part">
          <div className="head"><h2>Húzza ki, ami kell</h2><p>Nyomjon egy fiókra, és felkerül a listájára. A végén egy levélben elküldheti a boltnak.</p></div>
          <div className="shop">
            <ul className="drawers">
              {GOODS.map(([id, name, text]) => { const on = list.some((i) => i.name === name); return (
                <li key={id}><button type="button" className="drawer" aria-pressed={on} onClick={() => (on ? setList((l) => l.filter((i) => i.name !== name)) : add(name))}><img src={`/pics/${id}.webp`} alt="" width={420} height={420} loading="lazy" /><span className="label"><b>{name}</b><i>{text}</i></span></button></li>
              ); })}
            </ul>
            <form className="list" onSubmit={(e) => { e.preventDefault(); location.href = `mailto:${mails.join(",")}?subject=${encodeURIComponent("Csavarlista")}&body=${encodeURIComponent(letter)}`; }}>
              <h3>Az Ön listája</h3>
              {list.length ? <ul>{list.map((i) => (
                <li key={i.id}><b>{i.name}</b>
                  <label>Méret<input value={i.size} placeholder="M8 × 40" onChange={(e) => edit(i.id, { size: e.target.value })} /></label>
                  <label>Darab<input type="number" inputMode="numeric" min={1} value={i.n || ""} onChange={(e) => edit(i.id, { n: Math.max(0, Math.round(Number(e.target.value))) })} /></label>
                  <button type="button" className="off" aria-label={`${i.name} törlése`} onClick={() => setList((l) => l.filter((x) => x.id !== i.id))}><X weight="bold" size={18} /></button></li>
              ))}</ul> : <p>Még üres. Válasszon egy fiókot, vagy mérje le a csavarját lejjebb.</p>}
              <button type="submit" className="btn" disabled={!list.length}>Levél a boltnak <EnvelopeSimple weight="bold" size={20} /></button>
              <p className="small">A saját levelezője nyílik meg, kész levéllel. Innen semmi nem megy el magától.</p>
            </form>
          </div>
        </section>

        <section id="meret" className="part dark">
          <div className="head"><h2>Nem tudja, mekkora csavar kell?</h2><p>Mérje le itt. Tartsa a régit a képernyőhöz, és keresse meg a rajzban a párját.</p></div>
          <Measure add={add} />
        </section>

        <section id="bolt" className="part visit">
          <div className="head"><h2>Felka utca 3.</h2><p className="open" role="status">{open}</p></div>
          <address>
            <div><h3>Nyitvatartás</h3><p>Hétfőtől péntekig<br /><b>7:00–15:00</b></p><p>Szombaton, vasárnap és ünnepnapokon zárva</p></div>
            <div><h3>Telefon</h3><p><a href="tel:+3612390693">06 1 239 0693</a><a href="tel:+36307314992">06 30 731 4992</a></p></div>
            <div><h3>E-mail</h3><p>{mails.map((m) => <a key={m} href={`mailto:${m}`}>{m}</a>)}</p></div>
            <div><h3>Cím</h3><p>1136 Budapest, Felka utca 3.</p><p><a className="btn" href={map}>Útvonal <MapPin weight="bold" size={20} /></a></p></div>
          </address>
          <p className="small foot">A Kitebright Studio nem hivatalos bemutató oldala. A Felka-Csavar Kft. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">Erről a bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}

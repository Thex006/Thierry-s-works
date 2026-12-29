const LAYERS: [string, number][] = [["White gravel, sends the sun back", 78], ["Tar and felt, layer on layer", 128], ["Foam insulation", 186], ["The roof deck, also your ceiling", 262]];
const stone = (i: number) => { const f = (k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; return { x: 24 + i * 7.52, y: 88 - f(1) * 14, rx: 5 + f(2) * 4, ry: 4 + f(3) * 3, a: f(4) * 180 }; };

/** Flat roofs: drawn on graph paper, the way they draw every one of them. */
export default function Eichler() {
  return (
    <section id="flat" className="part flatroof">
      <div className="six"><p className="huge">6,500</p><h2>flat roofs. We know our Eichlers.</h2><p className="lead">A flat roof has nowhere to hide a mistake. So we measure yours, draw it on graph paper right there at the house, and plan where every drop goes.</p></div>
      <svg className="plan" viewBox="0 0 930 372" role="img" aria-label="A drawing of a flat roof cut open: white gravel, tar and felt, foam insulation, and the wooden deck that is also the ceiling">
        <g className="pen">
          {Array.from({ length: 72 }, (_, i) => { const s = stone(i); return <ellipse key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} rx={s.rx.toFixed(1)} ry={s.ry.toFixed(1)} transform={`rotate(${s.a.toFixed(0)} ${s.x.toFixed(1)} ${s.y.toFixed(1)})`} className="gravel" />; })}
          <path className="felt" d="M20 96H566V108H20ZM20 112H566V124H20ZM20 128H566V140H20Z" />
          <path className="foam" d="M20 144H566V214H20Z" /><path className="hatch" d={Array.from({ length: 27 }, (_, i) => `M${20 + i * 20.2} 214l20-70`).join("")} />
          {Array.from({ length: 7 }, (_, i) => <path key={i} className="deck" d={`M${20 + i * 78} 218h78v44h-78z`} />)}
          <path className="beam" d="M90 262h70v96h-70zM426 262h70v96h-70z" />
        </g>
        {LAYERS.map(([t, y], i) => <g key={t} className="note"><path d={`M${i === 3 ? 566 : 572} ${[84, 118, 180, 240][i]}L620 ${y - 6}H636`} /><text x="644" y={y}>{t}</text></g>)}
        <g className="note"><path d="M20 60V44M566 60V44M20 52H566" /><text x="293" y="38" textAnchor="middle">your roof, to scale</text></g>
      </svg>
      <p className="key">From the top: white gravel that sends the sun back, tar and felt layer on layer, foam insulation, and the roof deck, which is also your ceiling.</p>
      <p className="more">Tar and gravel, reflective membranes, cool capsheet, modified bitumen or Metacrylics. We tell you which one fits, and why.</p>
    </section>
  );
}

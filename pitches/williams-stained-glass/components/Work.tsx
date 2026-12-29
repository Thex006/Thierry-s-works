const WORK: [string, string, string][] = [
  ["Homes", "Windows for the bathroom, the kitchen, the stairs. Cabinet doors and mirrors too.", "cobalt"],
  ["Front doors", "Door panels, the glass above and the glass beside. Insulated if you want it.", "honey"],
  ["Churches", "New windows, and new life for old ones.", "ruby"],
  ["Restaurants and offices", "Glass with your name in it, or just a very good wall.", "green"],
  ["Etched glass", "Sandblasted drawings on clear glass and mirrors.", "clear"],
];

/** What they make: a leaded panel, one pane each. */
export default function Work() {
  return (
    <section id="work" className="panel" aria-label="What we make">
      <div className="cell say-it"><h2>Where do you want the light?</h2><p className="lead">We are a family studio. Since 1984 we draw, cut, lead and hang stained glass around Pittsburgh, in West Virginia, Ohio and Maryland.</p></div>
      {WORK.map(([h, t, c]) => <div key={h} className={`cell ${c}`}><h3>{h}</h3><p>{t}</p></div>)}
      <div className="cell five"><p className="n">5</p><p><b>free drawings or changes.</b> You pay by the square foot and by how fine the pattern is. After the fifth drawing we ask for a deposit.</p></div>
    </section>
  );
}

const free = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Tower Ceramics could look like. Tower Ceramics Limited hasn&apos;t ordered or approved it.</p>
      <p>The addresses, phone number, opening hours, styles, range names, brands and warehouse figures come from the company&apos;s own public website (towerceramics.com). We read them on 25 December 2026, so call before you travel.</p>
      <p>The tiles in the pictures are our own examples, not photos of their stock, and so are the sizes in the planner. The number of tiles is an estimate with 10% spare. Matching a tile by email is our idea for the site.</p>
      <p>The hall, the market street, the pool and the store room are real places from the free library of <a href="https://polyhaven.com">Poly Haven</a>, <a href={free}>CC0</a>. The marble, stone, onyx, terrazzo, wood, concrete and cardboard are scans from <a href="https://ambientcg.com">ambientCG</a>, <a href={free}>CC0</a>.</p>
      <p>The mosaic in the pool is a Roman one from Pompeii, now in Naples. The photo is from <a href="https://commons.wikimedia.org/wiki/File:Mosa%C3%AFque_de_la_vie_marine,_Pomp%C3%A9i,_Italie.jpg">Wikimedia Commons</a>, public domain. We rebuilt it stone by stone and taught the sea bass to swim.</p>
      <p>This page uses no cookies and stores nothing. Its buttons only open your own email, phone or map.</p>
      <p>If you work at Tower Ceramics and want something changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we&apos;ll do it.</p>
      <p><a className="btn" href="/"><span>Back to the tiles</span></a></p>
    </main>
  );
}

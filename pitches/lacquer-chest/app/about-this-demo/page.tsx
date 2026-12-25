const free = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for The Lacquer Chest could look like. The Lacquer Chest Limited hasn&apos;t ordered or approved it.</p>
      <p>The address, phone numbers, opening hours, history, film list and names of pieces come from the shop&apos;s own public website (lacquerchest.com). We read them on 25 December 2026, so they may have changed since.</p>
      <p>The antiques in the pictures aren&apos;t the shop&apos;s stock, and none of them is a prop from a real film. They&apos;re 3D scans from the free library of <a href="https://polyhaven.com">Poly Haven</a>, <a href={free}>CC0</a>, as are the wood, plaster and stone. The shop shelf, the kitchen and the ship are sets we built ourselves.</p>
      <p>The cinema is a photo of a real one: <a href="https://polyhaven.com/a/pretville_cinema">Pretville Cinema</a>, Poly Haven, <a href={free}>CC0</a>.</p>
      <p>The painted sea is The North Cape by Moonlight by Peder Balke, 1848, from <a href="https://www.metmuseum.org/art/collection">The Metropolitan Museum of Art</a>, public domain.</p>
      <p>This page uses no cookies and stores nothing. Its buttons only open your own email, phone or map.</p>
      <p>If you work at The Lacquer Chest and want something changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we&apos;ll do it.</p>
      <p><a className="btn" href="/"><span>Back to the shop</span></a></p>
    </main>
  );
}

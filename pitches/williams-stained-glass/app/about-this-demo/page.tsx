const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Williams Stained Glass Studio could look like. The studio did not order or approve it.</p>
      <p>The story, the services, the free drawings, the opening hours, the addresses and the customer&rsquo;s words come from williamsstainedglass.com. We read it on December 29, 2026.</p>
      <p>None of the windows here were made by the studio. We drew all of them. The city window is the real map of downtown Pittsburgh: streets, rivers, bridges and the height of the houses &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL). Some heights are our guess.</p>
      <p>The rocking chair, the stone floor, the plaster and the wood are from <a href="https://polyhaven.com">Poly Haven</a> (<a href={cc0}>CC0</a>).</p>
      <p>The page uses no cookies and keeps nothing.</p>
      <p>If you work at Williams Stained Glass Studio and want something changed or the page taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will.</p>
      <p><a className="btn" href="/">Back to the page</a></p>
    </main>
  );
}

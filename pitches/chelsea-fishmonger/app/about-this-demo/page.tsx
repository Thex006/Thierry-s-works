const by = "https://creativecommons.org/licenses/by/4.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for The Chelsea Fishmonger could look like. The shop didn&rsquo;t order it and hasn&rsquo;t approved it.</p>
      <p>The address, phone number and story come from the shop&rsquo;s own public website and from published interviews with Rex Goldsmith. The opening hours come from an online listing. We read them in December 2026, so please call before you visit.</p>
      <p>The months are a guide. They come from the Cornwall Good Seafood Guide (mackerel, sea bass, John Dory, bream, sardines, monkfish, scallops, cuttlefish), The Caterer&rsquo;s seasonal calendar (turbot, Dover sole, squid, lobster) and Rex&rsquo;s own advice that shellfish is best from September to April (oysters). The amounts for each person are our rough guide.</p>
      <p>The fish are real 3D scans of real animals, most of them made in Japan, so some are close relatives of the fish named here. We made them lighter and lit them ourselves: <a href="https://sketchfab.com/ffishAsia-and-floraZia">ffish.asia / floraZia.com</a> (mackerel, sea bass, bream, John Dory, gurnard, sardine, monkfish, flatfish, sole, ray, squid, cuttlefish, scallop, oyster), <a href={by}>CC BY 4.0</a>.</p>
      <p>Also <a href={by}>CC BY 4.0</a> and changed by us: the lobster by Emm (Scenario), the mussels on rock by Abby Crawford, and the fishing boat by artfletch. The boat was scanned in Suffolk. We painted over its number, because it isn&rsquo;t one of the boats that supply this shop. Boulder, sand and lemon: <a href="https://polyhaven.com">Poly Haven</a>, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>.</p>
      <p>The view of St Michael&rsquo;s Mount is a <a href="https://www.pexels.com/photo/island-on-sea-with-castle-8904046/">photo from Pexels</a> by markiwan. The sea in front of it is ours.</p>
      <p>This site uses no cookies and stores nothing. Your list stays on your screen, and the buttons only open your own phone or map.</p>
      <p>If you work at The Chelsea Fishmonger and would like this changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we&rsquo;ll do it.</p>
      <p><a className="btn" href="/"><span>Back to the counter</span></a></p>
    </main>
  );
}

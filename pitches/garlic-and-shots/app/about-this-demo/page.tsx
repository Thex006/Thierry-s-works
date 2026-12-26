const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/", by = "https://creativecommons.org/licenses/by/4.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Garlic &amp; Shots could look like. The restaurant did not order or approve it.</p>
      <p>The shots, dishes, house lines, address, phone number and email come from garlicandshots.com and the June 2017 menu on it, read on 26 December 2026. We put the Swedish words into English and shortened the list, so please check the menu in the restaurant. The opening hours are the ones CAMRA lists.</p>
      <p>The colours of the shots are worked out from what is in them. They are drawings, not photos of the drinks, and the garlic marks next to the dishes are our guess.</p>
      <p>The garlic bulb is &ldquo;Garlic&rdquo; by <a href="https://sketchfab.com/3d-models/233ab4b716ef4d14a03148f50868a01b">Moshe Caine</a>, and the opened one is &ldquo;Garlic&rdquo; by <a href="https://sketchfab.com/3d-models/fccb65d701a54ba2b4874ab94c2be911">Mantas Talmantas</a>, both <a href={by}>CC BY 4.0</a>, made lighter and lit again. The bar and the street at night are photos from <a href="https://polyhaven.com">Poly Haven</a>, <a href={cc0}>CC0</a>. They don&rsquo;t show the restaurant or Frith Street. We made the rest.</p>
      <p>The page uses no cookies and keeps nothing.</p>
      <p>If you work at Garlic &amp; Shots and want something changed or the page taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will.</p>
      <p><a className="btn" href="/">Back to the page</a></p>
    </main>
  );
}

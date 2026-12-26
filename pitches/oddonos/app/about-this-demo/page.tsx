const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Oddono&rsquo;s could look like. Oddono&rsquo;s did not order or approve it.</p>
      <p>The shops, hours, flavours, cake sizes, prices and awards come from oddonos.com, read on 26 December 2026. Please check with the shop before you go, or before you count on a price.</p>
      <p>Oddono&rsquo;s own site hides its email address from programs, so the order button uses info@oddonos.com, which is our guess.</p>
      <p>We made the gelato, the nuts, the pans and the cake in 3D. They are not photos of what Oddono&rsquo;s sells. The café around the counter and the studio light are from <a href="https://polyhaven.com">Poly Haven</a>, <a href={cc0}>CC0</a>.</p>
      <p>The page uses no cookies and keeps nothing. The order opens in your own email program, and we never see it.</p>
      <p>If you work at Oddono&rsquo;s and want something changed or the page taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will.</p>
      <p><a className="btn" href="/">Back to the page</a></p>
    </main>
  );
}

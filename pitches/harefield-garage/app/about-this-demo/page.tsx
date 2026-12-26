const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/", by = "https://creativecommons.org/licenses/by/4.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Harefield Garage could look like. The garage did not order or approve it.</p>
      <p>The services, guarantees, discounts, hours, address and history come from harefieldgarage.co.uk, read on 26 December 2026. That site says 2011 at the bottom, so please ring the garage before you count on anything.</p>
      <p>The MOT dates follow the rules on <a href="https://www.gov.uk/getting-an-mot/when-to-get-an-mot">gov.uk</a> for cars in England. Some vehicles have other rules, for example taxis.</p>
      <p>The car is &ldquo;Triumph TR6&rdquo; by Alexios Apokaukos, from Sketchfab, <a href={by}>CC BY 4.0</a>. We added rust, primer, paint, new parts underneath and the number plates. The garage and the road are photos from <a href="https://polyhaven.com">Poly Haven</a>, <a href={cc0}>CC0</a>. They are not photos of Harefield.</p>
      <p>The page uses no cookies and keeps nothing. The job card opens in your own email program, and we never see it.</p>
      <p>If you work at Harefield Garage and want something changed or the page taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will.</p>
      <p><a className="btn" href="/">Back to the page</a></p>
    </main>
  );
}

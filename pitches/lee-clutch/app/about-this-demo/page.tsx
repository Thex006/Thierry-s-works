const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Lee Clutch Centre could look like. The company did not order or approve it.</p>
      <p>The address, phone number, opening times, price, warranty, makes and areas come from leeclutchcentre.com. We read it on 25 December 2026, so ask the company if the price still holds.</p>
      <p>The gear lever and its answers are our idea and only general advice. It opens your own email with your choices in it. We don&rsquo;t receive it, and this page uses no cookies and stores nothing.</p>
      <p>The clutch, the gears and the street name plate are 3D models we made, not the company&rsquo;s own parts or sign.</p>
      <p>The workshop, the railway arch, the bricks and the road are photos from <a href="https://polyhaven.com">Poly Haven</a>, all <a href={cc0}>CC0</a>. The arch is at Birkbeck Street in London. None of them has anything to do with the company.</p>
      <p>If you work at Lee Clutch Centre and would like something changed or this page taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will do it.</p>
      <p><a className="btn" href="/"><span>Back to the page</span></a></p>
    </main>
  );
}

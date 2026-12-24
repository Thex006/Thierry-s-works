const free = "https://creativecommons.org/publicdomain/zero/1.0/";
const works: [string, string, string][] = [
  ["Stierberg Sunrise (the snowy field and its light)", "Poly Haven", "https://polyhaven.com/a/stierberg_sunrise"],
  ["Snow 010 A", "ambientCG", "https://ambientcg.com/view?id=Snow010A"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Hotfrost could look like. Hotfrost Limited did not order it and has not approved it.</p>
      <p>The addresses, phone numbers, emails, delivery notes and the list of parts come from the company’s own public website, hotfrost.co.uk, read on 24 December 2026. They may have changed since. Being on the list does not mean a part is in stock today.</p>
      <p>The temperatures and pressures in the journey are one worked example: propane (R290), evaporating at −25 °C and condensing at 40 °C. The pressure tool uses values worked out with <a href="http://www.coolprop.org/">CoolProp</a>. It is a guide, not a replacement for the maker’s chart.</p>
      <p>The coil, compressor, condenser and valve are our own models, not Hotfrost products. The ice crystals were grown with a physics model of real frost.</p>
      <p>The page uses no cookies and stores nothing. The button on the list only opens your own email app.</p>
      <ul>{works.map(([what, by, page]) => <li key={what}><a href={page}>{what}</a>, {by}, <a href={free}>CC0</a></li>)}</ul>
      <p>If you work at Hotfrost and want something changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will do it.</p>
      <p><a className="btn" href="/">Back to the coil</a></p>
    </main>
  );
}

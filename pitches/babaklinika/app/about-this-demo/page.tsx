const works: [string, string, string, string, string][] = [
  ["Szkennelt plüssmaci", "Google LLC", "https://app.gazebosim.org/GoogleResearch/fuel/models/Lovable_Huggable_Cuddly_Boutique_Teddy_Bear_Beige", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["Porcelánbaba", "Jean-Pierre Dalbéra", "https://commons.wikimedia.org/wiki/File:Poup%C3%A9e_B%C3%A9b%C3%A9_Jumeau_(Mus%C3%A9e_des_arts_d%C3%A9coratifs,_Paris).jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"],
  ["Singer varrógép", "Marmotte21599", "https://commons.wikimedia.org/wiki/File:1-_vue_d%27ensemble_machine_%C3%A0_navette.JPG", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a Babaklinika új weboldala. A bolt nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A történet, a cím, az elérhetőségek és a nyitvatartás a Babaklinika saját, nyilvános weboldaláról való. 2026. december 24-én olvastuk, azóta változhatott. A régi oldalon két nyitvatartás is szerepel, mi az újabbat írtuk ki. Az ünnepek alatt érdemes előbb telefonálni.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A kórlap gombja csak a saját levelezőjét nyitja meg.</p>
      <p>A képek nem a Babaklinika képei. A vászon és a ragtapasz a Poly Haven szabadon használható anyaga (CC0). A többit más emberek tették elérhetővé, mi vágtuk és színeztük őket:</p>
      <ul>{works.map(([what, by, page, name, terms]) => <li key={what}><a href={page}>{what}</a>, {by}, <a href={terms}>{name}</a></li>)}</ul>
      <p>Ha Ön a Babaklinikánál dolgozik, és módosítást vagy törlést kér, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/">Vissza a macihoz</a></p>
    </main>
  );
}

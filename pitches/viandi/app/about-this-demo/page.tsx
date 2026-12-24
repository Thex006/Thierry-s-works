const works: [string, string, string, string, string][] = [
  ["Plüssmaci", "Google LLC", "https://app.gazebosim.org/GoogleResearch/fuel/models/Lovable_Huggable_Cuddly_Boutique_Teddy_Bear_Beige", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["Cipő", "Google LLC", "https://app.gazebosim.org/GoogleResearch/fuel/models/Mens_Striper_Sneaker_in_White_rnp8HUli59Y", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["Törölköző", "Google LLC", "https://app.gazebosim.org/GoogleResearch/fuel/models/Threshold_Hand_Towel_Blue_Medallion_16_x_27", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["Flakon", "Google LLC", "https://app.gazebosim.org/GoogleResearch/fuel/models/Marc_Anthony_True_Professional_Strictly_Curls_Curl_Defining_Lotion", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a Viandi új weboldala. A cég nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A történet, a cím, az elérhetőségek és a nyitvatartás a Viandi saját, nyilvános weboldaláról (viandi.hu) való. 2026. december 24-én olvastuk, azóta változhatott. Az ünnepek alatt érdemes előbb telefonálni. A légitársaságok méretei a Which? 2026. december 9-i összeállításából és a Wizz Air oldaláról valók.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A javítási űrlap gombja csak a saját levelezőjét nyitja meg.</p>
      <p>A képek nem a Viandi termékei. A bőröndöt és a gépet mi modelleztük. A reptéri csarnok fotója, a fényképezőgép, a vekker és a gumikacsa a Poly Haven szabadon használható anyaga (CC0). A többi tárgyat a Google szkennelte be, mi egyszerűsítettük őket:</p>
      <ul>{works.map(([what, by, page, name, terms]) => <li key={what}><a href={page}>{what}</a>, {by}, <a href={terms}>{name}</a></li>)}</ul>
      <p>Ha Ön a Viandinál dolgozik, és módosítást vagy törlést kér, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/">Vissza a bőröndhöz</a></p>
    </main>
  );
}

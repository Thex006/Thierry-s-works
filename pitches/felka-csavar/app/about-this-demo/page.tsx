const free = "https://creativecommons.org/publicdomain/zero/1.0/";
const works: [string, string, string][] = [
  ["Machine Shop 02 (műhely)", "Poly Haven", "https://polyhaven.com/a/machine_shop_02"],
  ["Hinoki Planks (fagerenda)", "Poly Haven", "https://polyhaven.com/a/hinoki_planks"],
  ["Chipboard 005 (forgácslap)", "ambientCG", "https://ambientcg.com/view?id=Chipboard005"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>A bemutatóról</h1>
      <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a Felka-Csavar új weboldala. A cég nem rendelte meg, és nem hagyta jóvá.</p>
      <p>A cím, az elérhetőségek, a nyitvatartás és a termékek listája a cég saját, nyilvános weboldaláról (felkacsavar.hu) való. 2026. december 24-én olvastuk, azóta változhatott. Az ünnepek alatt érdemes előbb telefonálni.</p>
      <p>A méretmérő szokásos metrikus értékekkel számol. A „kb.” jelölésűek irányértékek, fontos munkánál kérdezze meg a boltot.</p>
      <p>Az oldal nem használ sütiket, és nem tárol semmit. A listát elküldő gomb csak a saját levelezőjét nyitja meg.</p>
      <p>A csavarokat mi modelleztük, nem a bolt termékfotói. A Szabadság hidat a valóságban szegecsek tartják össze, a csavarokból épülő híd játék.</p>
      <ul>
        <li><a href="https://commons.wikimedia.org/wiki/File:Ol%C3%A1h_Igor_-_Szabads%C3%A1g_h%C3%ADd.jpg">Szabadság híd</a>, Oláh Igor, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. A hajót levettük róla, készítettünk egy híd nélküli változatot, és oldalra megtoldottuk. A mi változataink ugyanezzel az engedéllyel használhatók.</li>
        {works.map(([what, by, page]) => <li key={what}><a href={page}>{what}</a>, {by}, <a href={free}>CC0</a></li>)}
      </ul>
      <p>Ha Ön a Felka-Csavarnál dolgozik, és módosítást vagy törlést kér, írjon a <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
      <p><a className="btn" href="/">Vissza a csavarokhoz</a></p>
    </main>
  );
}

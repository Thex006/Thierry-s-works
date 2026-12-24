const photos: [string, string, string, string, string][] = [
  ["Almáskert", "Fred Friggens", "https://commons.wikimedia.org/wiki/File:Herefordshire_Orchard_-_Flickr_-_Fred_Friggens.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"],
  ["Meggy", "Rod Waddington", "https://commons.wikimedia.org/wiki/File:Morello_Cherries_(11530343543).jpg", "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"],
  ["Az alma húsa", "AllTheUsernamesAreInUse", "https://commons.wikimedia.org/wiki/File:EverCrisp_cross-section.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
];

export default function About() {
  return (
    <main id="main" className="mx-auto min-h-svh max-w-[680px] px-5 py-16">
      <h1 className="heading-1">A bemutatóról</h1>
      <div className="about mt-8 space-y-6">
        <p>Ezt az oldalt a Kitebright Studio, a Punctum cége készítette, hogy megmutassa, milyen lehetne a Szatmárkert új weboldala. A szövetkezet nem rendelte meg, és nem hagyta jóvá.</p>
        <p>A számok, az elérhetőségek és a szlogen a szövetkezet saját, nyilvános weboldaláról származnak. Kovács Oszkár mondata a Lidl Akadémia Plusz oldalán megjelent történetből való. Mindet 2026. december 24-én olvastuk, azóta változhattak. A fajták rövid leírását mi írtuk.</p>
        <p>Az oldal nem használ sütiket, és nem tárol semmit. Az ajánlatkérő gomb csak a saját levelezőjét nyitja meg. A kamionok számát 24 tonnás rakománnyal becsüljük.</p>
        <p>A képek nem a Szatmárkert képei. Az almák szkennelt, szabadon használható modellek (ambientCG és Poly Haven, CC0), a golden héját mi színeztük át. A fotókat más emberek tették szabadon elérhetővé, mi vágtuk őket méretre:</p>
        <ul className="space-y-1">{photos.map(([what, who, page, name, terms]) => <li key={what}><a className="plain" href={page}>{what}</a>, {who}, <a className="plain" href={terms}>{name}</a></li>)}</ul>
        <p>Ha Ön a Szatmárkertnél dolgozik, és módosítást vagy törlést kér, írjon a <a className="plain" href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> címre, és levesszük.</p>
        <p><a className="btn button-md" href="/">Vissza az almához</a></p>
      </div>
    </main>
  );
}

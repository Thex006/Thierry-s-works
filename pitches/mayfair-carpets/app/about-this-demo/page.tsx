const works: [string, string, string, string, string][] = [
  ["Garden Carpet, 22.100.128", "The Met", "https://www.metmuseum.org/art/collection/search?q=22.100.128", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Silk Kashan Carpet, The Emperor’s Carpet and Medallion Ushak Carpet", "The Met", "https://www.metmuseum.org/art/collection/search?q=carpet", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Star Kazak Carpet", "The Met", "https://www.metmuseum.org/art/collection/search/447483", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Tekke Main Carpet", "The Met", "https://www.metmuseum.org/art/collection/search/447504", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Ballroom", "Poly Haven", "https://polyhaven.com/a/ballroom", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ["Combination Room", "Poly Haven", "https://polyhaven.com/a/combination_room", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Mayfair Carpet Gallery could look like. The gallery did not order it and has not approved it.</p>
      <p>The addresses, phone numbers and prices come from the gallery’s own public website, mayfaircarpetgallery.co.uk, read on 24 December 2026. They may have changed since. It gives no opening hours, so please call first.</p>
      <p>This page uses no cookies and stores nothing. The size finder only opens your own email app.</p>
      <p>The carpets shown are not for sale at the gallery. They are museum carpets, and the rooms are not the gallery’s rooms. All are free to use:</p>
      <ul>{works.map(([what, by, page, name, terms]) => <li key={what}><a href={page}>{what}</a>, {by}, <a href={terms}>{name}</a></li>)}
        <li><a href="https://commons.wikimedia.org/wiki/File:London_Skyline_(125508655).jpeg">London Skyline</a>, Ilya Grigorik, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. We cropped it and gave it depth, and our version is shared under the same licence.</li></ul>
      <p>If you work at Mayfair Carpet Gallery and want something changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will do it.</p>
      <p><a className="btn" href="/">Back to the carpet</a></p>
    </main>
  );
}

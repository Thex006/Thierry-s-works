const pictures = [
  ["Girl with a Pearl Earring, Johannes Vermeer", "https://commons.wikimedia.org/wiki/File:1665_Girl_with_a_Pearl_Earring.jpg"],
  ["Hare, Albrecht Dürer", "https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_-_Hare,_1502_-_Google_Art_Project.jpg"],
  ["Woman with a Parasol, Claude Monet", "https://commons.wikimedia.org/wiki/File:Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg"],
  ["Hunters in the Snow, Pieter Bruegel the Elder", "https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Hunters_in_the_Snow_(Winter)_-_Google_Art_Project.jpg"],
  ["Almond Blossom, Vincent van Gogh", "https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg"],
  ["The Birth of Venus, Sandro Botticelli", "https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg"],
] as const;

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show the Medici Gallery what a new website could look like. The gallery did not order it and has not approved it.</p>
      <p>The history, address, opening hours, kinds of cards and list of painters come from the public websites of the Medici Gallery and the Medici Society. We read them on 24 December 2026, so they may have changed. Their two websites show different opening hours, and we used the ones that appear most often. Please call before you travel.</p>
      <p>The five cards on the mantelpiece are examples, not the gallery&apos;s own cards. The page sets no cookies and stores nothing. The buttons only open your own email app.</p>
      <p>The paintings are in the public domain, from Wikimedia Commons:</p>
      <ul>{pictures.map(([name, page]) => <li key={name}><a href={page}>{name}</a></li>)}</ul>
      <p>The marble bust, the gold frames and the wall fabric are free models from Poly Haven, and the marble and the envelope paper are from ambientCG (all CC0). We dyed the fabric red, and cut Bruegel&apos;s painting into layers so you can walk into it.</p>
      <p>If you work at the Medici Gallery and want this changed or removed, email <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and it will come down.</p>
      <p><a className="btn" href="/">Back to the mantelpiece</a></p>
    </main>
  );
}

const free = "https://creativecommons.org/publicdomain/zero/1.0/";
const works: [string, string][] = [
  ["carrot_cake", "Carrot Cake"], ["food_apple_01", "Food Apple 01"], ["lemon", "Lemon"], ["food_ginger_01", "Food Ginger 01"], ["food_pears_asian_01", "Food Pears Asian 01"], ["yellow_onion", "Yellow Onion"],
  ["wooden_cutting_board", "Wooden Cutting Board"], ["wooden_spoon", "Wooden Spoon"], ["wooden_bowl_01", "Wooden Bowl 01"], ["pot_enamel_01", "Pot Enamel 01"], ["oak_wood_planks", "Oak Wood Planks"], ["oak_veneer_04", "Oak Veneer 04"], ["herringbone_parquet", "Herringbone Parquet"], ["rough_linen", "Rough Linen"], ["small_empty_room_1", "Small Empty Room 1"],
];

export default function About() {
  return (
    <main id="main" className="about">
      <h1>About this demo</h1>
      <p>Kitebright Studio, a Punctum company, made this page to show what a new website for Books for Cooks could look like. The shop did not order it or approve it.</p>
      <p>The address, phone number, opening times, history and services come from the shop&apos;s own public website, booksforcooks.com. The lunch days come from <a href="https://thenudge.com/shops/books-for-cooks/">The Nudge</a>. We read them on 25 December 2026, and they may have changed since. Ring before you make a special trip.</p>
      <p>The cookbook, the recipe and all 8,000 books on the wall are made up for this page. We have not baked the cake, so please don&apos;t take the recipe too seriously.</p>
      <p>The page uses no cookies and stores nothing. The buttons only open your own email or phone.</p>
      <p>The food, the kitchen things, the wood and the daylight are free scans and photographs from Poly Haven, <a href={free}>CC0</a>:</p>
      <ul>{works.map(([id, name]) => <li key={id}><a href={`https://polyhaven.com/a/${id}`}>{name}</a></li>)}</ul>
      <p>If you work at Books for Cooks and would like something changed or taken down, write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a> and we will do it.</p>
      <p><a className="btn" href="/">Back to the kitchen table</a></p>
    </main>
  );
}

import { WORK, NUM, TEL } from "@/lib/house";

export default function Work() {
  return (
    <section id="work" className="part work">
      <div className="head"><h2>From the top twig down to the stump</h2><p className="lead">One tree behind the house, or a whole city’s worth. The same crew looks after both.</p></div>
      <ul className="jobs">{WORK.map(([name, what]) => <li key={name}><h3>{name}</h3><p>{what}</p></li>)}</ul>
      <p className="now"><b>Something just came down?</b> <a className="btn" href={TEL}>Call {NUM}</a></p>
    </section>
  );
}

import { ArrowUpRight } from "@phosphor-icons/react";
import { ED, JOHN, MAP, NUM, TEL, VIC, mail } from "@/lib/house";

const FACTS = [["Certified arborists", "On our staff and up in the trees with the crews."], ["Union crews", "In 2007 we were the first tree trimming company to sign with the Laborers’ International Union. People stay with us for years."], ["License 654506", "California contractor’s license for landscaping and tree service."], ["Mulch and firewood", "Your old tree, or somebody else’s. Ask Vic."]];
const PEOPLE = [["Ed Archibald", "Owner and president", "Free estimates", ED, "Free estimate, please"], ["John Payton", "General manager", "Cities, businesses, bigger jobs", JOHN, "A tree job for V&E"], ["Vic", "Daily operations", "Mulch and firewood", VIC, "Mulch or firewood"]];

export default function Crew() {
  return (
    <section id="crew" className="part crew">
      <div className="head"><h2>Still Vic and Ed</h2><p className="lead">The office is still in Orange. The crews go all over Southern California.</p></div>
      <ul className="facts">{FACTS.map(([h, t]) => <li key={h}><h3>{h}</h3><p>{t}</p></li>)}</ul>
      <div className="call">
        <div className="big"><a href={TEL}>{NUM}</a><a className="at" href={MAP}>2425 N. Batavia St, Orange, CA 92865 <ArrowUpRight weight="bold" size={22} /></a></div>
        <ul className="people">{PEOPLE.map(([n, job, about, to, subject]) => <li key={n}><a href={mail(to, subject)}><b>{about}</b><span>{n}, {job.toLowerCase()}</span><em>{to}</em></a></li>)}</ul>
      </div>
      <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. V&amp;E Tree Service did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
    </section>
  );
}

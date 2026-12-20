import { notFound } from "next/navigation";

const DOCS: Record<string, { title: string; body: string[] }> = {
  privacy: {
    title: "Privacy",
    body: [
      "Plinth is a concept product demo. Accounts, sites and messages you create are stored in a small database on the computer running this demo, and nowhere else.",
      "We keep your name, email address and a hashed password so you can log in. Card numbers typed at checkout are checked and thrown away; only the card brand and last four digits are kept, as a real payment provider would return.",
      "Published sites count page views as a single number. There are no cookies on published sites and no tracking scripts.",
    ],
  },
  terms: {
    title: "Terms",
    body: [
      "This is a demonstration of a website builder. No real payments are taken and no sites are published to the public internet beyond the machine running the demo.",
      "Templates use photographs from Unsplash under the Unsplash licence. Business names inside the templates are fictional.",
    ],
  },
};

export default async function Legal({ params }: { params: Promise<{ doc: string }> }) {
  const d = DOCS[(await params).doc];
  if (!d) notFound();
  return (
    <section className="mx-auto max-w-[760px] px-6 pb-32 pt-40">
      <h1 className="text-[44px] font-semibold tracking-[-0.03em] md:text-[64px]">{d.title}</h1>
      <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-ink-2">
        {d.body.map((p) => <p key={p}>{p}</p>)}
      </div>
    </section>
  );
}

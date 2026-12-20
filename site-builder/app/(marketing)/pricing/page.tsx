import { Pricing } from "@/components/marketing/Pricing";
import { currentUser, userPlan } from "@/lib/auth";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const user = await currentUser();
  const plan = user ? (await userPlan(user.id)).plan.id : undefined;
  return (
    <section className="mx-auto max-w-[1320px] px-6 pb-32 pt-40 md:px-10">
      <h1 data-enter className="mx-auto max-w-[16ch] text-center text-[44px] font-semibold leading-[1] tracking-[-0.035em] md:text-[72px]">Simple prices, no setup fee</h1>
      <p data-enter style={{ ["--d" as string]: "100ms" }} className="mx-auto mt-6 max-w-[50ch] text-center text-[17px] text-ink-2">Build for free as long as you like. Choose a plan the day you want your site online.</p>
      <div className="mt-14">
        <Pricing signedIn={!!user} currentPlan={plan} />
      </div>
      <div className="mt-20 grid gap-4 md:grid-cols-3">
        {[
          ["Cancel any time", "Stop from the billing page in two clicks. Your site stays live until the paid period ends."],
          ["Hosting included", "No servers, no plugins, no security updates to remember. It is all part of the plan."],
          ["Change plans freely", "Move up or down whenever your business changes. New prices apply from the next bill."],
        ].map(([t, b], i) => (
          <div key={t} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className="rounded-[24px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
            <h2 className="text-xl font-semibold">{t}</h2>
            <p className="mt-2 text-[15px] text-ink-2">{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

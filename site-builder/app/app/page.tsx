import Link from "next/link";
import { Plus, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { currentUser, userPlan } from "@/lib/auth";
import { q } from "@/lib/db";
import { SiteCard, type SiteRow } from "@/components/app/SiteCard";

export const metadata = { title: "Your sites" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ upgraded?: string }> }) {
  const user = (await currentUser())!;
  const { plan } = await userPlan(user.id);
  const { upgraded } = await searchParams;
  const sites = await q<SiteRow>(
    "select id, name, slug, template, published, views, updated_at from sites where user_id = $1 order by updated_at desc",
    [user.id],
  );
  const live = sites.filter((s) => s.published).length;
  const views = sites.reduce((a, s) => a + s.views, 0);
  return (
    <div className="mx-auto max-w-[1200px]">
      {upgraded && (
        <div data-enter className="mb-8 flex items-center gap-3 rounded-2xl bg-[#e8f7ef] px-5 py-4 text-[#0d6b3a]">
          <CheckCircle size={22} weight="fill" />
          <p><span className="font-semibold">You are on {plan.name} now.</span> Open a site and press Publish to put it online.</p>
        </div>
      )}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-ink-3">Hello {user.name.split(" ")[0]}</p>
          <h1 className="mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em]">Your sites</h1>
        </div>
        <Link href="/app/new" className="btn btn-primary self-start"><Plus size={18} weight="bold" /> New site</Link>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3">
        {[
          ["Sites", `${sites.length} of ${plan.drafts >= 1000 ? "unlimited" : plan.drafts}`],
          ["Live", `${live} of ${plan.sites >= 1000 ? "unlimited" : plan.sites}`],
          ["Visits", String(views)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-4 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-5">
            <p className="text-sm text-ink-3">{k}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">{v}</p>
          </div>
        ))}
      </div>

      {sites.length === 0 ? (
        <div className="mt-8 grid place-items-center rounded-[28px] border-2 border-dashed border-line px-6 py-24 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">Your first site is one click away</h2>
          <p className="mt-2 max-w-[40ch] text-ink-2">Pick a template for your trade. You can change every word, photo and colour after.</p>
          <Link href="/app/new" className="btn btn-primary mt-6"><Plus size={18} weight="bold" /> Choose a template</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sites.map((s) => <SiteCard key={s.id} s={s} />)}
          <Link href="/app/new" className="grid min-h-[280px] place-items-center rounded-[24px] border-2 border-dashed border-line text-ink-3 transition-colors hover:border-cobalt hover:text-cobalt">
            <span className="flex flex-col items-center gap-2 font-semibold"><Plus size={28} /> New site</span>
          </Link>
        </div>
      )}
    </div>
  );
}

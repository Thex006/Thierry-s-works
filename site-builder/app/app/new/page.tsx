import { NewSite } from "@/components/app/NewSite";
import { TEMPLATES } from "@/lib/templates";

export const metadata = { title: "New site" };

export default async function NewPage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams;
  return (
    <div className="mx-auto max-w-[1200px]">
      <h1 className="text-[40px] font-semibold leading-none tracking-[-0.03em]">Pick a starting point</h1>
      <p className="mt-3 text-ink-2">Choose the template closest to your business. Everything on it can change later.</p>
      <div className="mt-8">
        <NewSite templates={TEMPLATES.map(({ id, name, niche, summary }) => ({ id, name, niche, summary }))} initial={template} />
      </div>
    </div>
  );
}

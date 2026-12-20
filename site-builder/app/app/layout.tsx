import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AppNav } from "@/components/app/AppNav";
import { currentUser, userPlan } from "@/lib/auth";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) {
    const h = await headers();
    redirect(`/login?next=${encodeURIComponent(h.get("x-pathname") ?? "/app")}`);
  }
  const { plan } = await userPlan(user.id);
  const unread = await one<{ n: number }>(
    "select count(*)::int as n from form_messages m join sites s on s.id = m.site_id where s.user_id = $1 and not m.read",
    [user.id],
  );
  return (
    <div className="min-h-[100svh] md:grid md:grid-cols-[260px_1fr]">
      <AppNav name={user.name} plan={plan.name} unread={unread?.n ?? 0} />
      <main id="main" className="min-w-0 px-5 py-8 md:px-12 md:py-12">{children}</main>
    </div>
  );
}

import { currentUser, userPlan } from "@/lib/auth";
import { one } from "@/lib/db";
import { body, fail, json } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const { id } = await params;
  const b = await body<{ publish: boolean }>(req);
  const site = await one<{ id: string; slug: string; published: boolean }>(
    "select id, slug, published from sites where id = $1 and user_id = $2",
    [id, user.id],
  );
  if (!site) return fail("Site not found", 404);

  if (b.publish === false) {
    await one("update sites set published = false where id = $1", [id]);
    return json({ ok: true, published: false });
  }

  const { plan } = await userPlan(user.id);
  if (plan.sites === 0) {
    return fail("Publishing needs a paid plan", 402, { upgrade: true });
  }
  const live = await one<{ n: number }>(
    "select count(*)::int as n from sites where user_id = $1 and published and id <> $2",
    [user.id, id],
  );
  if ((live?.n ?? 0) >= plan.sites) {
    return fail(`Your ${plan.name} plan publishes ${plan.sites} site${plan.sites === 1 ? "" : "s"}. Upgrade or unpublish another one.`, 402, { upgrade: true });
  }
  await one(
    "update sites set published = true, published_doc = doc, published_at = now() where id = $1",
    [id],
  );
  return json({ ok: true, published: true, url: `/s/${site.slug}` });
}

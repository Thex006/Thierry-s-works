import { currentUser, userPlan } from "@/lib/auth";
import { one } from "@/lib/db";
import { body, fail, json } from "@/lib/http";
import { slugify } from "@/lib/site";
import { getTemplate } from "@/lib/templates";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const b = await body<{ template: string; name: string }>(req);
  const t = getTemplate(String(b.template ?? ""));
  if (!t) return fail("Pick a template");
  const name = String(b.name ?? "").trim().slice(0, 60) || t.name;
  const { plan } = await userPlan(user.id);
  const count = await one<{ n: number }>("select count(*)::int as n from sites where user_id = $1", [user.id]);
  if ((count?.n ?? 0) >= plan.drafts) {
    return fail(`Your ${plan.name} plan holds ${plan.drafts} sites. Upgrade to add more.`, 402, { upgrade: true });
  }
  let slug = slugify(name);
  for (let i = 2; await one("select 1 from sites where slug = $1", [slug]); i++) slug = `${slugify(name)}-${i}`;
  const doc = { ...t.doc, brand: name };
  const site = await one<{ id: string }>(
    "insert into sites (user_id, name, slug, template, doc) values ($1, $2, $3, $4, $5) returning id",
    [user.id, name, slug, t.id, JSON.stringify(doc)],
  );
  return json({ id: site!.id });
}

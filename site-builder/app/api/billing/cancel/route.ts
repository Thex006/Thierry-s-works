import { activeSub, currentUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { body, fail, json } from "@/lib/http";

// Cancel at period end (or undo a pending cancel).
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const b = await body<{ resume: boolean }>(req);
  const sub = await activeSub(user.id);
  if (!sub) return fail("No active plan", 404);
  await q("update subscriptions set status = $1 where id = $2", [b.resume ? "active" : "canceling", sub.id]);
  return json({ ok: true });
}

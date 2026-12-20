import { activeSub, currentUser } from "@/lib/auth";
import { brand, DECLINE_CARD, luhn, validExpiry } from "@/lib/card";
import { one, q } from "@/lib/db";
import { body, fail, json } from "@/lib/http";
import { getPlan, priceCents, type Interval } from "@/lib/plans";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const b = await body<{ plan: string; interval: Interval; card: string; expiry: string; cvc: string; holder: string }>(req);
  const plan = getPlan(b.plan);
  if (plan.id === "free") return fail("Pick a paid plan");
  const interval: Interval = b.interval === "year" ? "year" : "month";
  const card = String(b.card ?? "").replace(/\D/g, "");
  if (!String(b.holder ?? "").trim()) return fail("Add the name on the card", 400, { field: "holder" });
  if (!luhn(card)) return fail("That card number is not valid", 400, { field: "card" });
  if (!validExpiry(String(b.expiry ?? ""))) return fail("Check the expiry date", 400, { field: "expiry" });
  if (!/^\d{3,4}$/.test(String(b.cvc ?? ""))) return fail("Check the security code", 400, { field: "cvc" });
  if (card === DECLINE_CARD) return fail("Your bank declined this card. Try another one.", 402, { field: "card" });

  // Simulated processing time, like a real payment provider round trip.
  await new Promise((r) => setTimeout(r, 900));

  const prev = await activeSub(user.id);
  if (prev) await q("update subscriptions set status = 'replaced' where id = $1", [prev.id]);

  const end = new Date();
  if (interval === "year") end.setFullYear(end.getFullYear() + 1);
  else end.setMonth(end.getMonth() + 1);

  await q(
    `insert into subscriptions (user_id, plan, billing_interval, status, card_brand, card_last4, current_period_end)
     values ($1, $2, $3, 'active', $4, $5, $6)`,
    [user.id, plan.id, interval, brand(card), card.slice(-4), end],
  );
  const n = await one<{ n: number }>("select count(*)::int + 1 as n from invoices");
  const number = `PL-${new Date().getFullYear()}-${String(n?.n ?? 1).padStart(5, "0")}`;
  await q(
    `insert into invoices (number, user_id, plan, billing_interval, amount_cents, status)
     values ($1, $2, $3, $4, $5, 'paid')`,
    [number, user.id, plan.id, interval, priceCents(plan, interval)],
  );
  return json({ ok: true, invoice: number });
}

import { checkLead } from "./lead";
import { leadEmail } from "./leadEmail";

export type Env = {
  RESEND_API_KEY?: string;
  LEAD_TO?: string;
  LEAD_FROM?: string;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

/** Best effort: memory is per server instance and nothing about the visitor is stored. */
function tooMany(ip: string): boolean {
  const now = Date.now();
  if (recent.size > 2000) recent.clear();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

export async function receiveLead(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "origin" }, { status: 403 });
  }
  const raw = await request.text();
  if (raw.length > 8000) return Response.json({ error: "size" }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "json" }, { status: 400 });
  }

  // People never see this field, so only a bot fills it in.
  if (body.fax) return Response.json({ ok: true });

  const result = checkLead(body);
  if (!result.ok) return Response.json({ error: "fields", fields: result.errors }, { status: 422 });

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (tooMany(ip)) return Response.json({ error: "rate" }, { status: 429 });

  const { RESEND_API_KEY, LEAD_TO, LEAD_FROM } = env;
  if (!RESEND_API_KEY || !LEAD_TO || !LEAD_FROM) {
    console.error("Lead email is not configured");
    return Response.json({ error: "delivery" }, { status: 503 });
  }
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: LEAD_FROM, to: [LEAD_TO], reply_to: result.lead.email, ...leadEmail(result.lead) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!sent.ok) throw new Error(`Resend answered ${sent.status}`);
  } catch (error) {
    console.error("Lead email failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "delivery" }, { status: 502 });
  }
  return Response.json({ ok: true });
}

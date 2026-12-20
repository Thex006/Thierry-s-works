import { one } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const m = await one<{ mime: string; bytes: Uint8Array }>("select mime, bytes from media where id = $1", [id]);
  if (!m) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(m.bytes), { headers: { "content-type": m.mime, "cache-control": "public, max-age=31536000, immutable" } });
}

import { redirectFor } from "./lang";

/** Opens the site in the visitor's language. Ad parameters stay on the URL. */
export async function pickLang({ request, next }: { request: Request; next: () => Promise<Response> }): Promise<Response> {
  const { headers } = request;
  const to = redirectFor(request.url, headers.get("cf-ipcountry"), headers.get("accept-language"), headers.get("referer"));
  return to ? new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store" } }) : next();
}

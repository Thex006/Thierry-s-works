/** Sends an address without a language to Hungarian or English. Ad parameters stay on the URL. */
export function pickLang({ request }: { request: Request }): Response {
  const url = new URL(request.url);
  const lang = /^\s*hu\b/i.test(request.headers.get("accept-language") ?? "") ? "hu" : "en";
  return new Response(null, {
    status: 302,
    headers: {
      Location: `/${lang}${url.pathname === "/" ? "" : url.pathname}${url.search}`,
      Vary: "Accept-Language",
      "Cache-Control": "no-store",
    },
  });
}

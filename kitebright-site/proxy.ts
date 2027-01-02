import { NextResponse, type NextRequest } from "next/server";
import { redirectFor } from "@/lib/lang";

/** Opens the site in the visitor's language. Ad parameters stay on the URL. */
export function proxy(request: NextRequest) {
  const { headers } = request;
  // The public host, so a link on this site is recognised as ours.
  const address = new URL(request.nextUrl.pathname + request.nextUrl.search, `https://${headers.get("host")}`);
  const to = redirectFor(address.href, headers.get("x-vercel-ip-country"), headers.get("accept-language"), headers.get("referer"));
  if (!to) return NextResponse.next();
  const response = NextResponse.redirect(new URL(to, request.url));
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };

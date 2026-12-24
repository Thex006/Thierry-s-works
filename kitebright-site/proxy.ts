import { NextResponse, type NextRequest } from "next/server";
import { LANGS } from "@/lib/lang";

/** Sends addresses without a language to Hungarian or English. Ad parameters stay on the URL. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LANGS.some((lang) => pathname === `/${lang}` || pathname.startsWith(`/${lang}/`))) return NextResponse.next();

  const wantsHungarian = /^\s*hu\b/i.test(request.headers.get("accept-language") ?? "");
  const url = request.nextUrl.clone();
  url.pathname = `/${wantsHungarian ? "hu" : "en"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };

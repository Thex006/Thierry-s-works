import { NextResponse, type NextRequest } from "next/server";

// Passes the requested path to server layouts so a login redirect can return there.
export function proxy(req: NextRequest) {
  const h = new Headers(req.headers);
  h.set("x-pathname", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.next({ request: { headers: h } });
}

export const config = { matcher: ["/app/:path*", "/editor/:path*", "/checkout"] };

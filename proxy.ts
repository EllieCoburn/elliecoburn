import { NextRequest, NextResponse } from "next/server";

/** Password protection for /admin. Username can be anything; the password is ADMIN_PASSWORD. */
export function proxy(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new NextResponse("Set ADMIN_PASSWORD to use the admin page.", { status: 503 });
  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    const given = decoded.slice(decoded.indexOf(":") + 1);
    if (given === password) return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Ellie Coburn admin"' },
  });
}

export const config = { matcher: ["/admin/:path*"] };

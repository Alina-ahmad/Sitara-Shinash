import { NextResponse, type NextRequest } from "next/server";
import jwt from "jsonwebtoken";

// Runs before these pages load: no valid login cookie, no page.
export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  try {
    if (!token) throw new Error("No token");
    jwt.verify(token, process.env.JWT_SECRET!); // rejects fake or expired tokens
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/constellations/:path*", "/station", "/leaderboard"],
};
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("admin_token")?.value;

  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    console.error("JWT_SECRET is missing");
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }

  const secretKey = new TextEncoder().encode(JWT_SECRET);

  // Public routes
  if (
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/setup"
  ) {
    return NextResponse.next();
  }

  // Prevent logged-in admins from accessing login page
  if (pathname === "/admin/login") {
    if (!token) {
      return NextResponse.next();
    }

    try {
      await jwtVerify(token, secretKey);

      // Already logged in -> redirect to admin dashboard
      return NextResponse.redirect(new URL("/admin", request.url));
    } catch {
      const response = NextResponse.next();
      response.cookies.delete("admin_token");
      return response;
    }
  }

  // Protect admin routes
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Unauthorized access. Token missing." },
        { status: 401 }
      );
    }

    return NextResponse.redirect(
      new URL("/admin/login", request.url)
    );
  }

  try {
    await jwtVerify(token, secretKey);

    return NextResponse.next();
  } catch (error) {
    console.error("Middleware Auth Error:", error);

    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Unauthorized access. Invalid or expired token." },
        { status: 401 }
      );
    }

    const response = NextResponse.redirect(
      new URL("/admin/login", request.url)
    );

    response.cookies.delete("admin_token");
    return response;
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
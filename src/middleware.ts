import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

const PUBLIC_ROUTE_PREFIXES = ["/auth", "/api/auth"];

const ADMIN_ROUTE_PREFIXES = ["/admin", "/api/admin"];

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isAdminRoute(pathname: string): boolean {
  return ADMIN_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;

  // Public routes (auth pages + auth APIs)
  if (isPublicRoute(pathname)) {
    if (!token) {
      return NextResponse.next();
    }
    try {
      const payload = verifyToken(token);
      // Already logged in
      if (payload.pinSet) {
        return NextResponse.redirect(new URL("/", request.url));
      }
      return NextResponse.redirect(new URL("/auth/setup-pin", request.url));
    } catch {
      // Invalid token, treat as not logged in
      return NextResponse.next();
    }
  }

  // Admin routes - require ADMIN role
  if (isAdminRoute(pathname)) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    try {
      const payload = verifyToken(token);
      if (payload.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }
      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
  }

  // Protected routes
  if (!token) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  try {
    const payload = verifyToken(token);
    if (!payload.pinSet) {
      return NextResponse.redirect(new URL("/auth/setup-pin", request.url));
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.*).*)"],
};
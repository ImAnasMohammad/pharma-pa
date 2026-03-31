import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const role = token?.role as string;

    const isAuthPage =
      req.nextUrl.pathname.startsWith("/login") ||
      req.nextUrl.pathname.startsWith("/signup");

    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL("/", req.url));
      }
      return null;
    }

    if (!isAuth) {
      return NextResponse.redirect(
        new URL(`/login?from=${encodeURIComponent(req.nextUrl.pathname)}`, req.url)
      );
    }

    // Redirect legacy /dashboard to role-based roots
    if (req.nextUrl.pathname === "/dashboard") {
      if (role === "Admin") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      if (["Manager", "Employee"].includes(role)) {
        return NextResponse.redirect(new URL("/employee", req.url));
      }
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Role-based protection
    const path = req.nextUrl.pathname;

    if (path.startsWith("/admin") && role !== "Admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (path.startsWith("/employee") && !["Admin", "Manager", "Employee"].includes(role)) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (path.startsWith("/checkout") && !["Admin", "Customer"].includes(role)) {
      // Allow any logged in user to checkout for now, but usually it's Customer
    }
  },
  {
    callbacks: {
      authorized: () => true,
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/employee/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
    "/checkout/:path*",
    "/cart",
    "/login",
    "/signup",
  ],
};

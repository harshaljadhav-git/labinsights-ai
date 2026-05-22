// apps/web/lib/auth.config.ts
// Edge-compatible NextAuth config — NO Prisma/Node-only imports here.
// Used by middleware (runs at the Edge) for route protection.

import type { NextAuthConfig } from "next-auth";
import type { Role } from "@labinsight/types";

/**
 * Public routes that don't require authentication.
 * All other routes default to requiring a session.
 */
const publicRoutes = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/api/auth",
];

/** Routes restricted to admin roles */
const adminRoutes = ["/dashboard/admin"];

/** Roles allowed to access admin routes */
const adminRoles: Role[] = ["LAB_ADMIN", "SUPER_ADMIN"];

export default {
  pages: {
    signIn: "/login",
    error: "/login",
    newUser: "/dashboard",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      // Allow public routes
      const isPublicRoute = publicRoutes.some(
        (route) => pathname === route || pathname.startsWith(`${route}/`)
      );
      if (isPublicRoute) return true;

      // Everything below requires login
      if (!isLoggedIn) return false;

      // Admin route gate
      const isAdminRoute = adminRoutes.some((route) =>
        pathname.startsWith(route)
      );
      if (isAdminRoute) {
        const userRole = (auth?.user as { role?: Role })?.role;
        if (!userRole || !adminRoles.includes(userRole)) {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
      }

      return true;
    },
  },
  providers: [], // Providers are declared in the full auth.ts config
} satisfies NextAuthConfig;

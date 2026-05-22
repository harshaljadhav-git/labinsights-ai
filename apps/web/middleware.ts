// apps/web/middleware.ts
// NextAuth v5 Edge Middleware — uses the edge-compatible config only.

import NextAuth from "next-auth";
import authConfig from "./lib/auth.config";

export const { auth: middleware } = NextAuth(authConfig);

// The `authorized` callback in auth.config.ts handles all the route logic:
// - Public routes pass through
// - Unauthenticated users on protected routes → redirect to /login
// - Non-admin users on /dashboard/admin/* → redirect to /dashboard

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public assets
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|demo|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

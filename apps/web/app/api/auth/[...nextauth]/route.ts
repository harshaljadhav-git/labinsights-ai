// apps/web/app/api/auth/[...nextauth]/route.ts
// NextAuth v5 route handler — re-exports from centralized auth config.

import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;

// apps/web/app/api/admin/users/route.ts
// GET  /api/admin/users — List all users (admin only)
// POST /api/admin/users — Create user (admin only)

import { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";
import { successResponse, errorResponse, parsePagination, withErrorHandler } from "@/lib/api-helpers";

const demoUsers = [
  { id: "1", name: "Jane Doe", email: "jane@example.com", role: "PATIENT", createdAt: "2025-11-20" },
  { id: "2", name: "Dr. Smith", email: "dr.smith@hospital.com", role: "DOCTOR", createdAt: "2025-12-01" },
  { id: "3", name: "Lab Admin", email: "admin@labcorp.com", role: "LAB_ADMIN", createdAt: "2025-10-15" },
  { id: "4", name: "John Patient", email: "john@email.com", role: "PATIENT", createdAt: "2026-01-10" },
];

export const GET = withErrorHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const { page, limit, skip } = parsePagination(searchParams);

  if (isDemoMode()) {
    return successResponse(demoUsers, {
      page,
      limit,
      total: demoUsers.length,
      totalPages: 1,
    });
  }

  const { prisma } = await import("@/lib/prisma");
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { reports: true } },
      },
    }),
    prisma.user.count(),
  ]);

  return successResponse(users, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

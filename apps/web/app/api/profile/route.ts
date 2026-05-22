// apps/web/app/api/profile/route.ts
// GET   /api/profile — Get current user profile
// PATCH /api/profile — Update profile

import { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";
import { successResponse, errorResponse, withErrorHandler } from "@/lib/api-helpers";

export const GET = withErrorHandler(async (req: NextRequest) => {
  if (isDemoMode()) {
    return successResponse({
      id: "demo-user-1",
      name: "Jane Doe",
      email: "demo@example.com",
      role: "PATIENT",
      dateOfBirth: "1990-06-15",
      gender: "female",
      bloodGroup: "B+",
      height: 165,
      weight: 62,
      phone: "+91 98765 43210",
    });
  }

  const { prisma } = await import("@/lib/prisma");
  // In production, get user from session
  const user = await prisma.user.findFirst({
    include: { patientProfile: true },
  });

  return successResponse(user);
});

export const PATCH = withErrorHandler(async (req: NextRequest) => {
  const body = await req.json();

  if (isDemoMode()) {
    return successResponse({ ...body, updated: true });
  }

  const { prisma } = await import("@/lib/prisma");
  const updated = await prisma.user.update({
    where: { id: body.id },
    data: {
      name: body.name,
      patientProfile: {
        upsert: {
          create: {
            dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
            gender: body.gender,
            bloodGroup: body.bloodGroup,
          },
          update: {
            dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
            gender: body.gender,
            bloodGroup: body.bloodGroup,
          },
        },
      },
    },
  });

  return successResponse(updated);
});

// apps/web/app/api/notifications/route.ts
// GET   /api/notifications — List user notifications
// PATCH /api/notifications — Mark notification(s) as read

import { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";
import { successResponse, errorResponse, withErrorHandler } from "@/lib/api-helpers";
import { demoNotifications } from "@/lib/demo-data";

export const GET = withErrorHandler(async (req: NextRequest) => {
  if (isDemoMode()) {
    return successResponse(demoNotifications);
  }

  const { prisma } = await import("@/lib/prisma");
  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return successResponse(notifications);
});

export const PATCH = withErrorHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { ids, markAllRead } = body;

  if (isDemoMode()) {
    return successResponse({ updated: true });
  }

  const { prisma } = await import("@/lib/prisma");

  if (markAllRead) {
    await prisma.notification.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
  } else if (ids && Array.isArray(ids)) {
    await prisma.notification.updateMany({
      where: { id: { in: ids } },
      data: { isRead: true },
    });
  }

  return successResponse({ updated: true });
});

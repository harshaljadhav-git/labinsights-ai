// apps/web/app/api/admin/system/route.ts
// GET /api/admin/system — System health metrics (admin only)

import { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";
import { successResponse, withErrorHandler } from "@/lib/api-helpers";

export const GET = withErrorHandler(async (req: NextRequest) => {
  if (isDemoMode()) {
    return successResponse({
      status: "healthy",
      services: {
        database: { status: "healthy", latency: 3 },
        redis: { status: "healthy", latency: 1 },
        documentAi: { status: "healthy", latency: 850 },
        anthropic: { status: "healthy", latency: 1200 },
      },
      queues: {
        ocr: { waiting: 0, active: 1, completed: 342, failed: 2 },
        ai: { waiting: 1, active: 0, completed: 340, failed: 1 },
      },
      memory: {
        used: 128 * 1024 * 1024,
        total: 512 * 1024 * 1024,
        percent: 25,
      },
      uptime: process.uptime(),
    });
  }

  // Production: gather real metrics
  const { prisma } = await import("@/lib/prisma");
  const { getOcrQueue, getAiQueue } = await import("@/lib/queue");

  const [ocrQueue, aiQueue, userCount, reportCount] = await Promise.all([
    getOcrQueue(),
    getAiQueue(),
    prisma.user.count(),
    prisma.report.count(),
  ]);

  const [ocrCounts, aiCounts] = await Promise.all([
    ocrQueue.getJobCounts(),
    aiQueue.getJobCounts(),
  ]);

  return successResponse({
    status: "healthy",
    counts: { users: userCount, reports: reportCount },
    queues: { ocr: ocrCounts, ai: aiCounts },
    memory: process.memoryUsage(),
    uptime: process.uptime(),
  });
});

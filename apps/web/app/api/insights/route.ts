// apps/web/app/api/insights/route.ts
// POST /api/insights — Trigger AI insight generation for a report

import { NextRequest } from "next/server";
import { isDemoMode, sleep } from "@/lib/utils";
import { successResponse, errorResponse, withErrorHandler } from "@/lib/api-helpers";
import { generateInsights } from "@/lib/anthropic";
import { enqueueAiJob } from "@/lib/queue";

export const POST = withErrorHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { reportId, parameters, patientContext } = body;

  if (!reportId || !parameters) {
    return errorResponse(
      "reportId and parameters are required",
      "VALIDATION_ERROR",
      400
    );
  }

  if (isDemoMode()) {
    // In demo mode, generate insights synchronously
    await sleep(500);
    const insights = await generateInsights(parameters, patientContext || {});

    return successResponse({
      reportId,
      status: "COMPLETED",
      insights,
    });
  }

  // Production: enqueue a BullMQ job
  const job = await enqueueAiJob({
    reportId,
    userId: body.userId || "unknown",
    parametersJson: JSON.stringify(parameters),
    patientContext: patientContext || {},
  });

  // Update report status
  const { prisma } = await import("@/lib/prisma");
  await prisma.report.update({
    where: { id: reportId },
    data: { status: "AI_PROCESSING" },
  });

  return successResponse({
    reportId,
    jobId: job.id,
    status: "AI_PROCESSING",
    message: "AI insight generation queued",
  });
});

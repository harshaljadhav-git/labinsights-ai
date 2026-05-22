// apps/web/app/api/ocr/route.ts
// POST /api/ocr — Trigger OCR processing for a report

import { NextRequest } from "next/server";
import { isDemoMode, sleep } from "@/lib/utils";
import { successResponse, errorResponse, withErrorHandler } from "@/lib/api-helpers";
import { processDocumentOCR } from "@/lib/documentai";
import { enqueueOcrJob } from "@/lib/queue";

export const POST = withErrorHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { reportId, gcsUri, mimeType, userId } = body;

  if (!reportId) {
    return errorResponse("reportId is required", "VALIDATION_ERROR", 400);
  }

  if (isDemoMode()) {
    // In demo mode, process synchronously with mock data
    await sleep(500);
    const parameters = await processDocumentOCR(gcsUri || "demo://", mimeType || "application/pdf");

    return successResponse({
      reportId,
      status: "OCR_COMPLETE",
      parametersCount: parameters.length,
      parameters,
    });
  }

  // Production: enqueue a BullMQ job for async processing
  const job = await enqueueOcrJob({
    reportId,
    userId: userId || "unknown",
    gcsUri,
    mimeType: mimeType || "application/pdf",
  });

  // Update report status
  const { prisma } = await import("@/lib/prisma");
  await prisma.report.update({
    where: { id: reportId },
    data: { status: "OCR_PROCESSING" },
  });

  return successResponse({
    reportId,
    jobId: job.id,
    status: "OCR_PROCESSING",
    message: "OCR processing job queued",
  });
});

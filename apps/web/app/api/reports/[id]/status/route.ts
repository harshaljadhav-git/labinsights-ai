// apps/web/app/api/reports/[id]/status/route.ts
// GET /api/reports/:id/status — Server-Sent Events (SSE) for real-time processing status

import { NextRequest } from "next/server";
import { isDemoMode, sleep } from "@/lib/utils";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      if (isDemoMode()) {
        // Simulate progressive status updates
        send("status", {
          reportId: id,
          status: "UPLOADED",
          message: "Report received",
          progress: 10,
        });

        await sleep(1500);
        send("status", {
          reportId: id,
          status: "OCR_PROCESSING",
          message: "Extracting text with Document AI...",
          progress: 30,
        });

        await sleep(2000);
        send("status", {
          reportId: id,
          status: "OCR_COMPLETE",
          message: "Text extraction complete. 17 parameters found.",
          progress: 50,
          parametersCount: 17,
        });

        await sleep(1000);
        send("status", {
          reportId: id,
          status: "AI_PROCESSING",
          message: "Generating AI health insights with Claude...",
          progress: 70,
        });

        await sleep(2500);
        send("status", {
          reportId: id,
          status: "COMPLETED",
          message: "Analysis complete! Your report is ready.",
          progress: 100,
          healthScore: 65,
          insightsCount: 4,
        });

        controller.close();
        return;
      }

      // Production: Poll the database for status changes
      let lastStatus = "";
      let attempts = 0;
      const maxAttempts = 60; // 5 minutes at 5-second intervals

      const pollInterval = setInterval(async () => {
        attempts++;
        if (attempts >= maxAttempts) {
          send("timeout", { reportId: id, message: "Processing timeout" });
          clearInterval(pollInterval);
          controller.close();
          return;
        }

        try {
          const { prisma } = await import("@/lib/prisma");
          const report = await prisma.report.findUnique({
            where: { id },
            select: {
              status: true,
              processingTimeMs: true,
              _count: { select: { parameters: true, insights: true } },
            },
          });

          if (!report) {
            send("error", { reportId: id, message: "Report not found" });
            clearInterval(pollInterval);
            controller.close();
            return;
          }

          if (report.status !== lastStatus) {
            lastStatus = report.status;

            const progressMap: Record<string, number> = {
              UPLOADED: 10,
              OCR_PROCESSING: 30,
              OCR_COMPLETE: 50,
              AI_PROCESSING: 70,
              COMPLETED: 100,
              ERROR: 0,
            };

            send("status", {
              reportId: id,
              status: report.status,
              progress: progressMap[report.status] || 0,
              parametersCount: report._count.parameters,
              insightsCount: report._count.insights,
              processingTimeMs: report.processingTimeMs,
            });

            if (report.status === "COMPLETED" || report.status === "ERROR") {
              clearInterval(pollInterval);
              controller.close();
            }
          }
        } catch (err) {
          console.error("[SSE Poll Error]", err);
        }
      }, 5000);

      // Send initial heartbeat
      send("connected", { reportId: id });

      // Cleanup on abort
      req.signal.addEventListener("abort", () => {
        clearInterval(pollInterval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

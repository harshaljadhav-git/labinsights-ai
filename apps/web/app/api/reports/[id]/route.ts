// apps/web/app/api/reports/[id]/route.ts
// GET    /api/reports/:id — Single report with parameters + insights
// DELETE /api/reports/:id — Delete a report

import { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";
import { successResponse, errorResponse, withErrorHandler } from "@/lib/api-helpers";
import { demoReports, demoParameters, demoInsights, getHealthScore } from "@/lib/demo-data";

export const GET = withErrorHandler(
  async (req: NextRequest, context: any) => {
    const { id } = await context.params;

    if (isDemoMode()) {
      const report = demoReports.find((r) => r.id === id);
      if (!report) {
        return errorResponse("Report not found", "NOT_FOUND", 404);
      }

      const parameters = demoParameters.filter((p) => p.reportId === id);
      const insights = demoInsights.filter((i) => i.reportId === id);
      const healthScore = getHealthScore(id);

      return successResponse({
        ...report,
        parameters,
        insights,
        healthScore,
      });
    }

    const { prisma } = await import("@/lib/prisma");
    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        parameters: { orderBy: { parameterName: "asc" } },
        insights: { orderBy: { severity: "asc" } },
      },
    });

    if (!report) {
      return errorResponse("Report not found", "NOT_FOUND", 404);
    }

    return successResponse(report);
  }
);

export const DELETE = withErrorHandler(
  async (req: NextRequest, context: any) => {
    const { id } = await context.params;

    if (isDemoMode()) {
      return successResponse({ deleted: true });
    }

    const { prisma } = await import("@/lib/prisma");
    await prisma.report.delete({ where: { id } });

    return successResponse({ deleted: true });
  }
);

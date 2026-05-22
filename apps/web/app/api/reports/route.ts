// apps/web/app/api/reports/route.ts
// GET  /api/reports   — List reports with pagination & filters
// POST /api/reports   — Create a new report

import { NextRequest } from "next/server";
import { isDemoMode } from "@/lib/utils";
import { successResponse, errorResponse, parsePagination, withErrorHandler } from "@/lib/api-helpers";
import { demoReports, demoParameters } from "@/lib/demo-data";

export const GET = withErrorHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const { page, limit, skip, sortBy, sortOrder } = parsePagination(searchParams);
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  if (isDemoMode()) {
    let filtered = [...demoReports];

    if (category && category !== "ALL") {
      filtered = filtered.filter((r) => r.category === category);
    }
    if (status && status !== "ALL") {
      filtered = filtered.filter((r) => r.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.labName.toLowerCase().includes(q)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      const aDate = new Date(a.uploadedAt).getTime();
      const bDate = new Date(b.uploadedAt).getTime();
      return sortOrder === "desc" ? bDate - aDate : aDate - bDate;
    });

    const total = filtered.length;
    const paginated = filtered.slice(skip, skip + limit);

    return successResponse(paginated, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }

  // Production: Prisma query
  const { prisma } = await import("@/lib/prisma");
  const where: Record<string, unknown> = {};

  if (category && category !== "ALL") where.category = category;
  if (status && status !== "ALL") where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { labName: { contains: search, mode: "insensitive" } },
    ];
  }

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
      include: {
        _count: { select: { parameters: true } },
      },
    }),
    prisma.report.count({ where }),
  ]);

  return successResponse(reports, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const body = await req.json();

  if (isDemoMode()) {
    const newReport = {
      id: `rep-${Date.now()}`,
      userId: "demo-user-1",
      title: body.title || "New Report",
      labName: body.labName || "Unknown Lab",
      category: body.category || "BLOOD_COUNT",
      status: "UPLOADED",
      testDate: body.testDate || new Date().toISOString(),
      uploadedAt: new Date().toISOString(),
      fileUrl: body.fileUrl || "",
      processingTimeMs: 0,
    };
    return successResponse(newReport, undefined, 201);
  }

  const { prisma } = await import("@/lib/prisma");
  const report = await prisma.report.create({
    data: {
      userId: body.userId,
      title: body.title,
      labName: body.labName,
      category: body.category,
      testDate: new Date(body.testDate),
      originalFileUrl: body.fileUrl,
      mimeType: body.mimeType || "application/pdf",
      fileSizeBytes: body.fileSizeBytes || 0,
    },
  });

  return successResponse(report, undefined, 201);
});

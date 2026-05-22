// apps/web/lib/api-helpers.ts
// Server-side API route helpers

import { NextRequest, NextResponse } from "next/server";
import { generateRequestId } from "@/lib/utils";
import type { ApiResponse } from "@labinsight/types";

/**
 * Standardized success response
 */
export function successResponse<T>(
  data: T,
  meta?: ApiResponse["meta"],
  status = 200
): NextResponse {
  const body: ApiResponse<T> = {
    success: true,
    data,
    meta,
    requestId: generateRequestId(),
  };
  return NextResponse.json(body, { status });
}

/**
 * Standardized error response
 */
export function errorResponse(
  message: string,
  code: string,
  status: number,
  details?: Record<string, unknown>
): NextResponse {
  const body: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
    requestId: generateRequestId(),
  };
  return NextResponse.json(body, { status });
}

/**
 * Higher-order function for error handling in API routes
 */
export function withErrorHandler(
  handler: (req: NextRequest, context?: unknown) => Promise<NextResponse>
) {
  return async (req: NextRequest, context?: unknown): Promise<NextResponse> => {
    try {
      return await handler(req, context);
    } catch (error) {
      console.error("[API Error]", {
        url: req.url,
        method: req.method,
        error: error instanceof Error ? error.message : "Unknown error",
        // Never log stack traces in production
        ...(process.env.NODE_ENV === "development" && {
          stack: error instanceof Error ? error.stack : undefined,
        }),
      });

      if (error instanceof Error) {
        // Prisma known errors
        if (error.message.includes("Record to update not found")) {
          return errorResponse("Resource not found", "NOT_FOUND", 404);
        }
        if (error.message.includes("Unique constraint")) {
          return errorResponse(
            "Resource already exists",
            "CONFLICT",
            409
          );
        }
      }

      return errorResponse(
        "An unexpected error occurred",
        "INTERNAL_ERROR",
        500
      );
    }
  };
}

/**
 * Parse pagination params from search params
 */
export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(
    100,
    Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10))
  );
  const sortBy = searchParams.get("sortBy") ?? "uploadedAt";
  const sortOrder = (searchParams.get("sortOrder") ?? "desc") as
    | "asc"
    | "desc";

  return { page, limit, sortBy, sortOrder, skip: (page - 1) * limit };
}

// apps/web/app/api/upload/route.ts
// POST /api/upload — Generate signed upload URL or handle demo upload

import { NextRequest } from "next/server";
import { isDemoMode, sleep } from "@/lib/utils";
import { successResponse, errorResponse, withErrorHandler } from "@/lib/api-helpers";
import { generateUploadSignedUrl, isAllowedFileType, isAllowedFileSize } from "@/lib/gcs";

export const POST = withErrorHandler(async (req: NextRequest) => {
  const body = await req.json();
  const { filename, contentType, fileSize, userId } = body;

  // Validate
  if (!filename || !contentType) {
    return errorResponse(
      "filename and contentType are required",
      "VALIDATION_ERROR",
      400
    );
  }

  if (!isAllowedFileType(contentType)) {
    return errorResponse(
      "File type not supported. Please upload PDF, JPG, or PNG.",
      "INVALID_FILE_TYPE",
      400
    );
  }

  if (fileSize && !isAllowedFileSize(fileSize)) {
    return errorResponse(
      "File exceeds 20MB limit.",
      "FILE_TOO_LARGE",
      400
    );
  }

  if (isDemoMode()) {
    await sleep(500); // Simulate latency
    return successResponse({
      signedUrl: "/api/upload/demo",
      gcsUri: `demo://reports/demo-user/${Date.now()}-${filename}`,
      fields: { "Content-Type": contentType },
    });
  }

  const result = await generateUploadSignedUrl(
    userId || "unknown",
    filename,
    contentType
  );

  return successResponse(result);
});

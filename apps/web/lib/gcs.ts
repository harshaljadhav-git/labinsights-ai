// apps/web/lib/gcs.ts
// Google Cloud Storage client with signed URL generation
// Falls back to local file handling in demo mode

import { isDemoMode } from "@/lib/utils";

interface UploadSignedUrlResult {
  signedUrl: string;
  gcsUri: string;
  fields?: Record<string, string>;
}

/**
 * Generate a signed URL for direct browser-to-GCS upload.
 * In demo mode, returns a fake URL and stores files locally.
 */
export async function generateUploadSignedUrl(
  userId: string,
  filename: string,
  contentType: string
): Promise<UploadSignedUrlResult> {
  if (isDemoMode()) {
    // Demo mode: return a mock URL
    const gcsPath = `reports/${userId}/${Date.now()}-${filename}`;
    return {
      signedUrl: `/api/upload/demo`,
      gcsUri: `demo://${gcsPath}`,
      fields: {
        "Content-Type": contentType,
      },
    };
  }

  // Production mode: use Google Cloud Storage
  const { Storage } = await import("@google-cloud/storage");
  const storage = new Storage();
  const bucket = storage.bucket(process.env.GCS_BUCKET_NAME!);
  const gcsPath = `reports/${userId}/${Date.now()}-${sanitizeFilename(filename)}`;
  const file = bucket.file(gcsPath);

  const [url] = await file.generateSignedPostPolicyV4({
    expires: Date.now() + 15 * 60 * 1000, // 15 minutes
    conditions: [
      ["content-length-range", 0, 20 * 1024 * 1024], // max 20MB
      ["eq", "$Content-Type", contentType],
    ],
    fields: { "Content-Type": contentType },
  });

  return {
    signedUrl: url.url,
    gcsUri: `gs://${process.env.GCS_BUCKET_NAME}/${gcsPath}`,
    fields: url.fields,
  };
}

/**
 * Generate a signed URL for reading/downloading a file from GCS.
 */
export async function generateReadSignedUrl(gcsUri: string): Promise<string> {
  if (isDemoMode()) {
    return "/demo-report-preview.pdf";
  }

  const { Storage } = await import("@google-cloud/storage");
  const storage = new Storage();

  // Parse gs://bucket/path
  const match = gcsUri.match(/^gs:\/\/([^/]+)\/(.+)$/);
  if (!match) throw new Error(`Invalid GCS URI: ${gcsUri}`);

  const [, bucketName, filePath] = match;
  const file = storage.bucket(bucketName).file(filePath);

  const [url] = await file.getSignedUrl({
    action: "read",
    expires: Date.now() + 60 * 60 * 1000, // 1 hour
  });

  return url;
}

/** Remove unsafe characters from filenames */
function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .toLowerCase();
}

/** Validate file type */
export function isAllowedFileType(mimeType: string): boolean {
  const allowed = [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];
  return allowed.includes(mimeType);
}

/** Validate file size (default max 20MB) */
export function isAllowedFileSize(
  bytes: number,
  maxMB: number = 20
): boolean {
  return bytes <= maxMB * 1024 * 1024;
}

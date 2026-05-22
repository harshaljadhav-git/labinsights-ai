// apps/web/lib/queue.ts
// BullMQ queue definitions for OCR and AI processing jobs

import { isDemoMode } from "@/lib/utils";

export interface OcrJobData {
  reportId: string;
  userId: string;
  gcsUri: string;
  mimeType: string;
}

export interface AiJobData {
  reportId: string;
  userId: string;
  parametersJson: string; // Serialized ExtractedParameter[]
  patientContext: {
    age?: number;
    gender?: string | null;
    bloodGroup?: string | null;
  };
}

let ocrQueue: any = null;
let aiQueue: any = null;

export async function getOcrQueue() {
  if (isDemoMode()) return createMockQueue("ocr-processing");

  if (!ocrQueue) {
    const { Queue } = await import("bullmq");
    ocrQueue = new Queue("ocr-processing", {
      connection: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT || "6379"),
      },
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: { age: 86400, count: 100 },
        removeOnFail: { age: 604800, count: 500 },
      },
    });
  }
  return ocrQueue;
}

export async function getAiQueue() {
  if (isDemoMode()) return createMockQueue("ai-insights");

  if (!aiQueue) {
    const { Queue } = await import("bullmq");
    aiQueue = new Queue("ai-insights", {
      connection: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT || "6379"),
      },
      defaultJobOptions: {
        attempts: 2,
        backoff: { type: "exponential", delay: 10000 },
        removeOnComplete: { age: 86400, count: 100 },
        removeOnFail: { age: 604800, count: 500 },
      },
    });
  }
  return aiQueue;
}

/**
 * Enqueue an OCR processing job
 */
export async function enqueueOcrJob(data: OcrJobData) {
  const queue = await getOcrQueue();
  return queue.add("process-ocr", data, {
    priority: 1,
    jobId: `ocr-${data.reportId}`,
  });
}

/**
 * Enqueue an AI insight generation job
 */
export async function enqueueAiJob(data: AiJobData) {
  const queue = await getAiQueue();
  return queue.add("generate-insights", data, {
    priority: 2,
    jobId: `ai-${data.reportId}`,
  });
}

// ── Mock Queue for Demo Mode ─────────────────────────────────────────────────

function createMockQueue(name: string) {
  return {
    name,
    add: async (jobName: string, data: any, opts?: any) => ({
      id: `mock-${Date.now()}`,
      name: jobName,
      data,
      opts,
      timestamp: Date.now(),
    }),
    getWaiting: async () => [],
    getActive: async () => [],
    getCompleted: async () => [],
    getFailed: async () => [],
    getJobCounts: async () => ({
      waiting: 0,
      active: 0,
      completed: 0,
      failed: 0,
      delayed: 0,
    }),
    close: async () => {},
  };
}

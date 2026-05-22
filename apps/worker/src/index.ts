// apps/worker/src/index.ts
// BullMQ Worker Entry Point — processes OCR and AI insight jobs

import { Worker } from "bullmq";
import { config } from "./config";
import { processOcrJob } from "./processors/ocr.processor";
import { processAiJob } from "./processors/ai.processor";

console.log("🧬 LabInsight AI Worker starting...");
console.log(`   Redis: ${config.redis.host}:${config.redis.port}`);
console.log(`   Demo Mode: ${config.isDemoMode}`);

// ── OCR Worker ───────────────────────────────────────────────────────────────

const ocrWorker = new Worker(
  config.queues.ocr.name,
  async (job) => {
    console.log(`[OCR] Processing job ${job.id} for report ${job.data.reportId}`);
    const startTime = Date.now();

    try {
      const result = await processOcrJob(job.data);
      const elapsed = Date.now() - startTime;
      console.log(`[OCR] ✅ Job ${job.id} completed in ${elapsed}ms — ${result.parametersCount} parameters extracted`);
      return result;
    } catch (err) {
      console.error(`[OCR] ❌ Job ${job.id} failed:`, err);
      throw err;
    }
  },
  {
    connection: config.redis,
    concurrency: config.queues.ocr.concurrency,
    limiter: {
      max: 10,
      duration: 60000, // 10 jobs per minute
    },
  }
);

ocrWorker.on("completed", (job) => {
  console.log(`[OCR] Job ${job.id} completed successfully`);
});

ocrWorker.on("failed", (job, err) => {
  console.error(`[OCR] Job ${job?.id} failed:`, err.message);
});

// ── AI Worker ────────────────────────────────────────────────────────────────

const aiWorker = new Worker(
  config.queues.ai.name,
  async (job) => {
    console.log(`[AI] Processing job ${job.id} for report ${job.data.reportId}`);
    const startTime = Date.now();

    try {
      const result = await processAiJob(job.data);
      const elapsed = Date.now() - startTime;
      console.log(`[AI] ✅ Job ${job.id} completed in ${elapsed}ms — ${result.insightsCount} insights generated`);
      return result;
    } catch (err) {
      console.error(`[AI] ❌ Job ${job.id} failed:`, err);
      throw err;
    }
  },
  {
    connection: config.redis,
    concurrency: config.queues.ai.concurrency,
    limiter: {
      max: 5,
      duration: 60000, // 5 jobs per minute (Claude rate limit)
    },
  }
);

aiWorker.on("completed", (job) => {
  console.log(`[AI] Job ${job.id} completed successfully`);
});

aiWorker.on("failed", (job, err) => {
  console.error(`[AI] Job ${job?.id} failed:`, err.message);
});

// ── Graceful Shutdown ────────────────────────────────────────────────────────

async function shutdown() {
  console.log("\n🛑 Shutting down workers...");
  await Promise.all([ocrWorker.close(), aiWorker.close()]);
  console.log("✅ Workers stopped.");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("✅ Workers are running. Press Ctrl+C to stop.");

// apps/worker/src/config.ts
// Worker configuration

export const config = {
  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379"),
  },
  queues: {
    ocr: {
      name: "ocr-processing",
      concurrency: 2,
    },
    ai: {
      name: "ai-insights",
      concurrency: 1,
    },
  },
  documentAi: {
    projectId: process.env.GCP_PROJECT_ID || "",
    location: process.env.DOCUMENTAI_LOCATION || "us",
    processorId: process.env.DOCUMENTAI_PROCESSOR_ID || "",
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || "",
    model: "claude-sonnet-4-20250514",
    maxTokens: 4096,
  },
  isDemoMode: process.env.DEMO_MODE === "true",
};

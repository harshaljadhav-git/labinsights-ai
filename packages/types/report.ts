// packages/types/report.ts
// Report, Parameter, and AI Insight types

import { z } from "zod";

// ── Test Categories ──────────────────────────────────────────────────────────

export const TEST_CATEGORIES = [
  "BLOOD_COUNT",
  "METABOLIC_PANEL",
  "LIPID_PANEL",
  "THYROID_PANEL",
  "LIVER_FUNCTION",
  "KIDNEY_FUNCTION",
  "VITAMINS_MINERALS",
  "HORMONES",
  "URINE_ANALYSIS",
  "DIABETES",
  "OTHER",
] as const;

export type TestCategory = (typeof TEST_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<TestCategory, string> = {
  BLOOD_COUNT: "Complete Blood Count",
  METABOLIC_PANEL: "Metabolic Panel",
  LIPID_PANEL: "Lipid Panel",
  THYROID_PANEL: "Thyroid Panel",
  LIVER_FUNCTION: "Liver Function",
  KIDNEY_FUNCTION: "Kidney Function",
  VITAMINS_MINERALS: "Vitamins & Minerals",
  HORMONES: "Hormones",
  URINE_ANALYSIS: "Urine Analysis",
  DIABETES: "Diabetes",
  OTHER: "Other",
};

// ── Parameter Status ─────────────────────────────────────────────────────────

export const PARAMETER_STATUSES = ["LOW", "NORMAL", "HIGH", "CRITICAL"] as const;
export type ParameterStatus = (typeof PARAMETER_STATUSES)[number];

export const STATUS_COLORS: Record<ParameterStatus, string> = {
  LOW: "#3b82f6",
  NORMAL: "#10b981",
  HIGH: "#f59e0b",
  CRITICAL: "#ef4444",
};

// ── Report Status ────────────────────────────────────────────────────────────

export const REPORT_STATUSES = [
  "PENDING",
  "PROCESSING",
  "ANALYZED",
  "COMPLETED",
  "FAILED",
] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

// ── Insight Severity ─────────────────────────────────────────────────────────

export const SEVERITIES = ["INFO", "WARNING", "CRITICAL"] as const;
export type Severity = (typeof SEVERITIES)[number];

// ── Zod Schemas (AI Response Validation) ─────────────────────────────────────

export const DietarySuggestionSchema = z.object({
  food: z.string(),
  reason: z.string(),
  quantity: z.string(),
  frequency: z.string(),
});

export const LifestyleSuggestionSchema = z.object({
  activity: z.string(),
  description: z.string(),
  duration: z.string(),
});

export const SupplementSuggestionSchema = z.object({
  name: z.string(),
  dosage: z.string(),
  timing: z.string(),
  note: z.string(),
});

export const SourceSchema = z.object({
  title: z.string(),
  url: z.string().url(),
});

export const AIInsightItemSchema = z.object({
  parameterName: z.string(),
  severity: z.enum(SEVERITIES),
  summary: z.string(),
  explanation: z.string(),
  dietarySuggestions: z.array(DietarySuggestionSchema),
  lifestyleSuggestions: z.array(LifestyleSuggestionSchema),
  supplementSuggestions: z.array(SupplementSuggestionSchema),
  warningFlags: z.array(z.string()),
  doctorNotes: z.string(),
  sources: z.array(SourceSchema),
});

export const AIInsightResponseSchema = z.object({
  insights: z.array(AIInsightItemSchema),
  overallHealthScore: z.number().min(0).max(100),
  overallSummary: z.string(),
  priorityActions: z.array(z.string()),
  disclaimer: z.string(),
});

// ── TypeScript Types (inferred from Zod) ─────────────────────────────────────

export type DietarySuggestion = z.infer<typeof DietarySuggestionSchema>;
export type LifestyleSuggestion = z.infer<typeof LifestyleSuggestionSchema>;
export type SupplementSuggestion = z.infer<typeof SupplementSuggestionSchema>;
export type AIInsightItem = z.infer<typeof AIInsightItemSchema>;
export type AIInsightResponse = z.infer<typeof AIInsightResponseSchema>;

// ── Report Upload Types ──────────────────────────────────────────────────────

export interface ReportUploadRequest {
  title: string;
  labName?: string;
  reportDate?: string;
  category: TestCategory;
}

export interface SignedUrlResponse {
  signedUrl: string;
  gcsUri: string;
  fields?: Record<string, string>;
}

// ── Report Summary Types ─────────────────────────────────────────────────────

export interface ReportSummary {
  id: string;
  title: string;
  labName: string | null;
  reportDate: string | null;
  uploadedAt: string;
  status: ReportStatus;
  category: TestCategory;
  parameterCount: number;
  abnormalCount: number;
  insightCount: number;
}

export interface HealthScore {
  score: number;
  totalParameters: number;
  normalParameters: number;
  abnormalParameters: number;
  criticalParameters: number;
}

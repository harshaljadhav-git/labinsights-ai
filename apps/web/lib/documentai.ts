// apps/web/lib/documentai.ts
// Google Document AI client for OCR extraction of lab report parameters

import { isDemoMode, sleep } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

export interface ExtractedParameter {
  parameterName: string;
  value: number;
  unit: string;
  referenceMin?: number;
  referenceMax?: number;
  status: "LOW" | "NORMAL" | "HIGH" | "CRITICAL";
  isAbnormal: boolean;
  rawText: string;
  category: string;
}

// ── Parameter Name → Category Mapping ────────────────────────────────────────

const PARAMETER_CATEGORIES: Record<string, string> = {
  hemoglobin: "BLOOD_COUNT",
  rbc: "BLOOD_COUNT",
  wbc: "BLOOD_COUNT",
  platelets: "BLOOD_COUNT",
  hematocrit: "BLOOD_COUNT",
  mcv: "BLOOD_COUNT",
  mch: "BLOOD_COUNT",
  mchc: "BLOOD_COUNT",
  neutrophils: "BLOOD_COUNT",
  lymphocytes: "BLOOD_COUNT",
  eosinophils: "BLOOD_COUNT",
  basophils: "BLOOD_COUNT",
  monocytes: "BLOOD_COUNT",

  glucose: "DIABETES",
  "hba1c": "DIABETES",
  "fasting glucose": "DIABETES",
  insulin: "DIABETES",

  "total cholesterol": "LIPID_PANEL",
  hdl: "LIPID_PANEL",
  ldl: "LIPID_PANEL",
  triglycerides: "LIPID_PANEL",
  vldl: "LIPID_PANEL",

  tsh: "THYROID_PANEL",
  t3: "THYROID_PANEL",
  t4: "THYROID_PANEL",
  "free t3": "THYROID_PANEL",
  "free t4": "THYROID_PANEL",

  "sgpt/alt": "LIVER_FUNCTION",
  "sgot/ast": "LIVER_FUNCTION",
  alt: "LIVER_FUNCTION",
  ast: "LIVER_FUNCTION",
  bilirubin: "LIVER_FUNCTION",
  "alkaline phosphatase": "LIVER_FUNCTION",
  albumin: "LIVER_FUNCTION",
  "total protein": "LIVER_FUNCTION",
  ggt: "LIVER_FUNCTION",

  creatinine: "KIDNEY_FUNCTION",
  urea: "KIDNEY_FUNCTION",
  bun: "KIDNEY_FUNCTION",
  "uric acid": "KIDNEY_FUNCTION",
  egfr: "KIDNEY_FUNCTION",

  "vitamin b12": "VITAMINS_MINERALS",
  "vitamin d": "VITAMINS_MINERALS",
  iron: "VITAMINS_MINERALS",
  ferritin: "VITAMINS_MINERALS",
  calcium: "VITAMINS_MINERALS",
  magnesium: "VITAMINS_MINERALS",
  zinc: "VITAMINS_MINERALS",
  folate: "VITAMINS_MINERALS",
  "folic acid": "VITAMINS_MINERALS",

  sodium: "METABOLIC_PANEL",
  potassium: "METABOLIC_PANEL",
  chloride: "METABOLIC_PANEL",
  bicarbonate: "METABOLIC_PANEL",
};

// ── OCR Processing ───────────────────────────────────────────────────────────

export async function processDocumentOCR(
  gcsUri: string,
  mimeType: string
): Promise<ExtractedParameter[]> {
  if (isDemoMode()) {
    return processDemoOCR();
  }

  const { DocumentProcessorServiceClient } = await import(
    "@google-cloud/documentai"
  );
  const client = new DocumentProcessorServiceClient();

  const processorName = `projects/${process.env.GCP_PROJECT_ID}/locations/${process.env.DOCUMENTAI_LOCATION}/processors/${process.env.DOCUMENTAI_PROCESSOR_ID}`;

  const [result] = await client.processDocument({
    name: processorName,
    gcsDocument: {
      gcsUri,
      mimeType,
    },
  });

  const document = result.document;
  if (!document) throw new Error("No document in Document AI response");

  const parameters: ExtractedParameter[] = [];

  // Parse form fields
  for (const page of document.pages ?? []) {
    for (const formField of page.formFields ?? []) {
      const name = formField.fieldName?.textAnchor?.content?.trim() ?? "";
      const value = formField.fieldValue?.textAnchor?.content?.trim() ?? "";

      if (!name || !value) continue;

      const parsed = parseLabValue(name, value);
      if (parsed) parameters.push(parsed);
    }
  }

  // Fallback: entity extraction
  for (const entity of document.entities ?? []) {
    if (entity.type === "lab_result" || entity.type === "test_result") {
      const parsed = parseEntityToParameter(entity);
      if (parsed) parameters.push(parsed);
    }
  }

  return deduplicateParameters(parameters);
}

// ── Value Parsing ────────────────────────────────────────────────────────────

export function parseLabValue(
  name: string,
  rawValue: string
): ExtractedParameter | null {
  // Pattern: "12.5 g/dL (13.5 - 17.5)" or "12.5 g/dL 13.5-17.5"
  const pattern =
    /^([\d.]+)\s*([a-zA-Z/%μ]+(?:\/[a-zA-Z]+)?)\s*(?:\(?\s*([\d.]+)\s*[-–]\s*([\d.]+)\s*\)?)?/;
  const match = rawValue.match(pattern);
  if (!match) return null;

  const value = parseFloat(match[1]);
  if (isNaN(value)) return null;

  const unit = match[2];
  const referenceMin = match[3] ? parseFloat(match[3]) : undefined;
  const referenceMax = match[4] ? parseFloat(match[4]) : undefined;

  const status = determineStatus(value, referenceMin, referenceMax);
  const isAbnormal = status !== "NORMAL";
  const category = categorizeParameter(name);

  return {
    parameterName: normalizeParameterName(name),
    value,
    unit,
    referenceMin,
    referenceMax,
    status,
    isAbnormal,
    rawText: rawValue,
    category,
  };
}

function parseEntityToParameter(entity: {
  type?: string | null;
  mentionText?: string | null;
  properties?: Array<{
    type?: string | null;
    mentionText?: string | null;
  }> | null;
}): ExtractedParameter | null {
  const name =
    entity.properties?.find((p) => p.type === "test_name")?.mentionText ?? "";
  const value =
    entity.properties?.find((p) => p.type === "test_value")?.mentionText ?? "";

  if (!name || !value) return null;
  return parseLabValue(name, value);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

export function determineStatus(
  value: number,
  min?: number,
  max?: number
): "LOW" | "NORMAL" | "HIGH" | "CRITICAL" {
  if (min === undefined || max === undefined) return "NORMAL";

  if (value < min * 0.7 || value > max * 1.5) return "CRITICAL";
  if (value < min) return "LOW";
  if (value > max) return "HIGH";
  return "NORMAL";
}

function normalizeParameterName(name: string): string {
  return name
    .replace(/[:\-_]+$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function categorizeParameter(name: string): string {
  const lowerName = name.toLowerCase().trim();
  for (const [key, category] of Object.entries(PARAMETER_CATEGORIES)) {
    if (lowerName.includes(key)) return category;
  }
  return "OTHER";
}

function deduplicateParameters(
  params: ExtractedParameter[]
): ExtractedParameter[] {
  const seen = new Map<string, ExtractedParameter>();
  for (const p of params) {
    const key = p.parameterName.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, p);
    }
  }
  return Array.from(seen.values());
}

// ── Demo Mode ────────────────────────────────────────────────────────────────

async function processDemoOCR(): Promise<ExtractedParameter[]> {
  await sleep(1500);

  return [
    { parameterName: "Hemoglobin", value: 11.2, unit: "g/dL", referenceMin: 13.5, referenceMax: 17.5, status: "LOW", isAbnormal: true, rawText: "11.2 g/dL (13.5-17.5)", category: "BLOOD_COUNT" },
    { parameterName: "RBC Count", value: 4.5, unit: "million/μL", referenceMin: 4.5, referenceMax: 5.5, status: "NORMAL", isAbnormal: false, rawText: "4.5 million/μL (4.5-5.5)", category: "BLOOD_COUNT" },
    { parameterName: "WBC Count", value: 7200, unit: "/μL", referenceMin: 4000, referenceMax: 11000, status: "NORMAL", isAbnormal: false, rawText: "7200 /μL (4000-11000)", category: "BLOOD_COUNT" },
    { parameterName: "Platelets", value: 180000, unit: "/μL", referenceMin: 150000, referenceMax: 400000, status: "NORMAL", isAbnormal: false, rawText: "180000 /μL", category: "BLOOD_COUNT" },
    { parameterName: "Vitamin B12", value: 180, unit: "pg/mL", referenceMin: 200, referenceMax: 900, status: "LOW", isAbnormal: true, rawText: "180 pg/mL (200-900)", category: "VITAMINS_MINERALS" },
    { parameterName: "Vitamin D", value: 15, unit: "ng/mL", referenceMin: 30, referenceMax: 100, status: "CRITICAL", isAbnormal: true, rawText: "15 ng/mL (30-100)", category: "VITAMINS_MINERALS" },
    { parameterName: "Fasting Glucose", value: 95, unit: "mg/dL", referenceMin: 70, referenceMax: 100, status: "NORMAL", isAbnormal: false, rawText: "95 mg/dL (70-100)", category: "DIABETES" },
    { parameterName: "HbA1c", value: 5.6, unit: "%", referenceMin: 4.0, referenceMax: 5.7, status: "NORMAL", isAbnormal: false, rawText: "5.6% (4.0-5.7)", category: "DIABETES" },
    { parameterName: "Total Cholesterol", value: 245, unit: "mg/dL", referenceMin: 0, referenceMax: 200, status: "HIGH", isAbnormal: true, rawText: "245 mg/dL (<200)", category: "LIPID_PANEL" },
    { parameterName: "HDL Cholesterol", value: 42, unit: "mg/dL", referenceMin: 40, referenceMax: 60, status: "NORMAL", isAbnormal: false, rawText: "42 mg/dL (40-60)", category: "LIPID_PANEL" },
    { parameterName: "LDL Cholesterol", value: 160, unit: "mg/dL", referenceMin: 0, referenceMax: 100, status: "HIGH", isAbnormal: true, rawText: "160 mg/dL (<100)", category: "LIPID_PANEL" },
    { parameterName: "Triglycerides", value: 178, unit: "mg/dL", referenceMin: 0, referenceMax: 150, status: "HIGH", isAbnormal: true, rawText: "178 mg/dL (<150)", category: "LIPID_PANEL" },
    { parameterName: "TSH", value: 3.8, unit: "μIU/mL", referenceMin: 0.4, referenceMax: 4.0, status: "NORMAL", isAbnormal: false, rawText: "3.8 μIU/mL (0.4-4.0)", category: "THYROID_PANEL" },
    { parameterName: "Creatinine", value: 0.9, unit: "mg/dL", referenceMin: 0.7, referenceMax: 1.3, status: "NORMAL", isAbnormal: false, rawText: "0.9 mg/dL (0.7-1.3)", category: "KIDNEY_FUNCTION" },
    { parameterName: "SGPT/ALT", value: 32, unit: "U/L", referenceMin: 7, referenceMax: 56, status: "NORMAL", isAbnormal: false, rawText: "32 U/L (7-56)", category: "LIVER_FUNCTION" },
    { parameterName: "Iron", value: 45, unit: "μg/dL", referenceMin: 60, referenceMax: 170, status: "LOW", isAbnormal: true, rawText: "45 μg/dL (60-170)", category: "VITAMINS_MINERALS" },
    { parameterName: "Ferritin", value: 18, unit: "ng/mL", referenceMin: 20, referenceMax: 250, status: "LOW", isAbnormal: true, rawText: "18 ng/mL (20-250)", category: "VITAMINS_MINERALS" },
  ];
}

// apps/worker/src/processors/ocr.processor.ts
// OCR processing job handler — calls Google Document AI

import { prisma } from "@labinsight/database";
import { config } from "../config";

interface OcrJobData {
  reportId: string;
  userId: string;
  gcsUri: string;
  mimeType: string;
}

interface OcrResult {
  reportId: string;
  parametersCount: number;
}

export async function processOcrJob(data: OcrJobData): Promise<OcrResult> {
  const { reportId, gcsUri, mimeType } = data;
  const startTime = Date.now();

  try {
    // Update status to OCR_PROCESSING
    await prisma.report.update({
      where: { id: reportId },
      data: { status: "OCR_PROCESSING" },
    });

    let parameters: any[];

    if (config.isDemoMode) {
      // Demo mode: return mock parameters
      parameters = getDemoParameters();
    } else {
      // Production: call Google Document AI
      const { DocumentProcessorServiceClient } = await import("@google-cloud/documentai");
      const client = new DocumentProcessorServiceClient();

      const processorName = `projects/${config.documentAi.projectId}/locations/${config.documentAi.location}/processors/${config.documentAi.processorId}`;

      const [result] = await client.processDocument({
        name: processorName,
        gcsDocument: { gcsUri, mimeType },
      });

      parameters = extractParameters(result.document);
    }

    // Store extracted parameters in the database
    if (parameters.length > 0) {
      await prisma.reportParameter.createMany({
        data: parameters.map((p) => ({
          reportId,
          parameterName: p.parameterName,
          value: p.value,
          unit: p.unit,
          referenceMin: p.referenceMin,
          referenceMax: p.referenceMax,
          status: p.status,
          isAbnormal: p.isAbnormal,
          category: p.category,
          rawText: p.rawText || "",
        })),
      });
    }

    const processingTimeMs = Date.now() - startTime;

    // Update report status
    await prisma.report.update({
      where: { id: reportId },
      data: {
        status: "OCR_COMPLETE",
        processingTimeMs,
      },
    });

    return { reportId, parametersCount: parameters.length };
  } catch (error) {
    // Mark report as error
    await prisma.report.update({
      where: { id: reportId },
      data: { status: "ERROR" },
    });
    throw error;
  }
}

function extractParameters(document: any): any[] {
  const parameters: any[] = [];

  for (const page of document?.pages ?? []) {
    for (const formField of page.formFields ?? []) {
      const name = formField.fieldName?.textAnchor?.content?.trim() ?? "";
      const value = formField.fieldValue?.textAnchor?.content?.trim() ?? "";
      if (!name || !value) continue;

      const parsed = parseLabValue(name, value);
      if (parsed) parameters.push(parsed);
    }
  }

  return parameters;
}

function parseLabValue(name: string, rawValue: string) {
  const pattern = /^([\d.]+)\s*([a-zA-Z/%μ]+(?:\/[a-zA-Z]+)?)\s*(?:\(?\s*([\d.]+)\s*[-–]\s*([\d.]+)\s*\)?)?/;
  const match = rawValue.match(pattern);
  if (!match) return null;

  const value = parseFloat(match[1]);
  if (isNaN(value)) return null;

  const unit = match[2];
  const referenceMin = match[3] ? parseFloat(match[3]) : undefined;
  const referenceMax = match[4] ? parseFloat(match[4]) : undefined;

  let status = "NORMAL";
  if (referenceMin !== undefined && referenceMax !== undefined) {
    if (value < referenceMin * 0.7 || value > referenceMax * 1.5) status = "CRITICAL";
    else if (value < referenceMin) status = "LOW";
    else if (value > referenceMax) status = "HIGH";
  }

  return {
    parameterName: name.trim(),
    value,
    unit,
    referenceMin,
    referenceMax,
    status,
    isAbnormal: status !== "NORMAL",
    category: "OTHER",
    rawText: rawValue,
  };
}

function getDemoParameters() {
  return [
    { parameterName: "Hemoglobin", value: 11.2, unit: "g/dL", referenceMin: 13.5, referenceMax: 17.5, status: "LOW", isAbnormal: true, category: "BLOOD_COUNT", rawText: "11.2 g/dL" },
    { parameterName: "Vitamin D", value: 15, unit: "ng/mL", referenceMin: 30, referenceMax: 100, status: "CRITICAL", isAbnormal: true, category: "VITAMINS_MINERALS", rawText: "15 ng/mL" },
    { parameterName: "Total Cholesterol", value: 245, unit: "mg/dL", referenceMin: 0, referenceMax: 200, status: "HIGH", isAbnormal: true, category: "LIPID_PANEL", rawText: "245 mg/dL" },
    { parameterName: "Fasting Glucose", value: 95, unit: "mg/dL", referenceMin: 70, referenceMax: 100, status: "NORMAL", isAbnormal: false, category: "DIABETES", rawText: "95 mg/dL" },
    { parameterName: "TSH", value: 3.8, unit: "μIU/mL", referenceMin: 0.4, referenceMax: 4.0, status: "NORMAL", isAbnormal: false, category: "THYROID_PANEL", rawText: "3.8 μIU/mL" },
  ];
}

// apps/web/lib/anthropic.ts
// Claude AI client for generating health insights from lab parameters

import { isDemoMode, sleep } from "@/lib/utils";
import type { AIInsightResponse } from "@labinsight/types";
import { AIInsightResponseSchema } from "@labinsight/types";

// ── System Prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are LabInsight AI, a medical laboratory report analysis assistant. 
You analyze blood test, urine test, and other lab report parameters and 
provide evidence-based, actionable lifestyle and dietary suggestions.

IMPORTANT RULES:
- You are NOT a doctor and must always include a disclaimer to consult a physician.
- Only provide suggestions for parameters that are outside normal reference ranges.
- Base all suggestions on peer-reviewed nutritional science.
- For CRITICAL values, always flag as urgent and recommend immediate medical attention.
- Suggestions must be practical, culturally diverse, and specific.
- Response must be valid JSON matching the schema exactly.
- Never diagnose diseases. Suggest improvements, not treatments.
- For vitamins/minerals deficiencies: provide top 10 food sources with quantity info.
- For elevated cholesterol: provide specific dietary swaps, not just "eat healthy".
- Consider interaction between parameters (e.g., low iron + low B12 = anemia risk).
- Always provide an overall health score from 0-100 based on the ratio of normal to abnormal parameters.
- Include 3-5 priority actions the patient should take immediately.`;

// ── Types ────────────────────────────────────────────────────────────────────

interface LabParameter {
  parameterName: string;
  value: number;
  unit: string;
  referenceMin?: number | null;
  referenceMax?: number | null;
  status: string;
  isAbnormal: boolean;
}

interface PatientContext {
  age?: number;
  gender?: string | null;
  bloodGroup?: string | null;
  chronicConditions?: string[];
  currentMedications?: string[];
}

// ── Prompt Builder ───────────────────────────────────────────────────────────

export function buildUserPrompt(
  parameters: LabParameter[],
  patient: PatientContext
): string {
  const abnormal = parameters.filter((p) => p.isAbnormal);
  const normal = parameters.filter((p) => !p.isAbnormal);

  return `
Patient Profile:
- Age: ${patient.age ?? "Unknown"} years
- Gender: ${patient.gender ?? "Unknown"}
- Blood Group: ${patient.bloodGroup ?? "Unknown"}
- Chronic Conditions: ${patient.chronicConditions?.join(", ") || "None reported"}
- Current Medications: ${patient.currentMedications?.join(", ") || "None reported"}

Abnormal Lab Parameters (${abnormal.length} found):
${abnormal
  .map(
    (p) => `
- ${p.parameterName}: ${p.value} ${p.unit} [${p.status}]
  Reference Range: ${p.referenceMin ?? "?"}-${p.referenceMax ?? "?"} ${p.unit}`
  )
  .join("")}

Normal Parameters for Context:
${normal.map((p) => `- ${p.parameterName}: ${p.value} ${p.unit} [NORMAL]`).join("\n")}

Generate detailed, actionable insights for each abnormal parameter.
Return a JSON object with the following structure:
{
  "insights": [...],
  "overallHealthScore": number (0-100),
  "overallSummary": "string",
  "priorityActions": ["string", ...],
  "disclaimer": "string"
}

Each insight should have:
- parameterName, severity (INFO/WARNING/CRITICAL), summary, explanation
- dietarySuggestions: [{food, reason, quantity, frequency}]
- lifestyleSuggestions: [{activity, description, duration}]
- supplementSuggestions: [{name, dosage, timing, note}]
- warningFlags: [string]
- doctorNotes: string
- sources: [{title, url}]
`;
}

// ── AI Client ────────────────────────────────────────────────────────────────

export async function generateInsights(
  parameters: LabParameter[],
  patient: PatientContext
): Promise<AIInsightResponse> {
  if (isDemoMode()) {
    return generateDemoInsights(parameters);
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY!,
  });

  const userPrompt = buildUserPrompt(parameters, patient);

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  // Extract text content from response
  const textContent = response.content.find((c) => c.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text content in Claude response");
  }

  // Parse and validate JSON response
  const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in Claude response");
  }

  const parsed = JSON.parse(jsonMatch[0]);
  const validated = AIInsightResponseSchema.parse(parsed);

  return validated;
}

// ── Demo Mode Fallback ───────────────────────────────────────────────────────

async function generateDemoInsights(
  parameters: LabParameter[]
): Promise<AIInsightResponse> {
  // Simulate processing time
  await sleep(2000);

  const abnormal = parameters.filter((p) => p.isAbnormal);
  const normalCount = parameters.length - abnormal.length;
  const score = Math.round(
    (normalCount / Math.max(parameters.length, 1)) * 100
  );

  return {
    insights: abnormal.map((p) => ({
      parameterName: p.parameterName,
      severity: p.status === "CRITICAL" ? "CRITICAL" : p.status === "HIGH" || p.status === "LOW" ? "WARNING" : "INFO",
      summary: `Your ${p.parameterName} is ${p.status.toLowerCase()} at ${p.value} ${p.unit}`,
      explanation: `Your ${p.parameterName} level of ${p.value} ${p.unit} is outside the normal reference range of ${p.referenceMin}-${p.referenceMax} ${p.unit}. This may indicate a need for dietary or lifestyle adjustments.`,
      dietarySuggestions: [
        {
          food: "Leafy green vegetables",
          reason: `Rich in nutrients that support healthy ${p.parameterName} levels`,
          quantity: "2 cups daily",
          frequency: "Daily",
        },
        {
          food: "Fatty fish (salmon, mackerel)",
          reason: "Excellent source of omega-3 fatty acids and essential nutrients",
          quantity: "2-3 servings per week",
          frequency: "3 times per week",
        },
      ],
      lifestyleSuggestions: [
        {
          activity: "Moderate aerobic exercise",
          description: "Walking, cycling, or swimming at moderate intensity",
          duration: "30 minutes, 5 times per week",
        },
      ],
      supplementSuggestions: [
        {
          name: "Multivitamin",
          dosage: "1 tablet daily",
          timing: "With breakfast",
          note: "Consult your doctor before starting any supplements",
        },
      ],
      warningFlags:
        p.status === "CRITICAL"
          ? ["Seek immediate medical attention for this critical value"]
          : [],
      doctorNotes: "Please consult your healthcare provider for a thorough evaluation.",
      sources: [
        {
          title: "National Institutes of Health - Lab Test Reference Ranges",
          url: "https://www.nih.gov/health-information",
        },
      ],
    })),
    overallHealthScore: score,
    overallSummary: `Based on your lab results, ${normalCount} out of ${parameters.length} parameters are within normal range. ${abnormal.length > 0 ? `${abnormal.length} parameter(s) require attention.` : "All parameters look healthy!"}`,
    priorityActions: abnormal.slice(0, 5).map(
      (p) => `Address ${p.status.toLowerCase()} ${p.parameterName} (${p.value} ${p.unit})`
    ),
    disclaimer:
      "⚠️ This analysis is for informational purposes only and does not constitute medical advice. Always consult with a qualified healthcare professional before making any changes to your diet, lifestyle, or medication.",
  };
}

// apps/worker/src/processors/ai.processor.ts
// AI insight generation job handler — calls Anthropic Claude

import { prisma } from "@labinsight/database";
import { config } from "../config";

interface AiJobData {
  reportId: string;
  userId: string;
  parametersJson: string;
  patientContext: {
    age?: number;
    gender?: string | null;
    bloodGroup?: string | null;
  };
}

interface AiResult {
  reportId: string;
  insightsCount: number;
  healthScore: number;
}

const SYSTEM_PROMPT = `You are LabInsight AI, a medical laboratory report analysis assistant.
You analyze lab report parameters and provide evidence-based, actionable lifestyle and dietary suggestions.
IMPORTANT: You are NOT a doctor. Always include a disclaimer to consult a physician.
Only provide suggestions for parameters outside normal reference ranges.
Response must be valid JSON.`;

export async function processAiJob(data: AiJobData): Promise<AiResult> {
  const { reportId, parametersJson, patientContext } = data;

  try {
    await prisma.report.update({
      where: { id: reportId },
      data: { status: "AI_PROCESSING" },
    });

    const parameters = JSON.parse(parametersJson);
    let insights: any;

    if (config.isDemoMode) {
      insights = getDemoInsights(parameters);
    } else {
      const Anthropic = (await import("@anthropic-ai/sdk")).default;
      const client = new Anthropic({ apiKey: config.anthropic.apiKey });

      const abnormal = parameters.filter((p: any) => p.isAbnormal);
      const userPrompt = `
Analyze these abnormal lab parameters and provide health insights:

Patient: Age ${patientContext.age || "Unknown"}, ${patientContext.gender || "Unknown"}

Abnormal Parameters:
${abnormal.map((p: any) => `- ${p.parameterName}: ${p.value} ${p.unit} [${p.status}] (Ref: ${p.referenceMin}-${p.referenceMax})`).join("\n")}

Return JSON with: { insights: [...], overallHealthScore: number, overallSummary: string, priorityActions: [...], disclaimer: string }
Each insight: { parameterName, severity, summary, explanation, dietarySuggestions: [{food,reason,quantity,frequency}], lifestyleSuggestions: [{activity,description,duration}], supplementSuggestions: [{name,dosage,timing,note}], warningFlags: [], doctorNotes: string }`;

      const response = await client.messages.create({
        model: config.anthropic.model,
        max_tokens: config.anthropic.maxTokens,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userPrompt }],
      });

      const textContent = response.content.find((c) => c.type === "text");
      if (!textContent || textContent.type !== "text") throw new Error("No text in Claude response");

      const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON in Claude response");

      insights = JSON.parse(jsonMatch[0]);
    }

    // Store insights in the database
    if (insights.insights && insights.insights.length > 0) {
      for (const insight of insights.insights) {
        await prisma.aIInsight.create({
          data: {
            reportId,
            parameterName: insight.parameterName,
            severity: insight.severity,
            summary: insight.summary,
            explanation: insight.explanation,
            dietarySuggestions: insight.dietarySuggestions || [],
            lifestyleSuggestions: insight.lifestyleSuggestions || [],
            supplementSuggestions: insight.supplementSuggestions || [],
            warningFlags: insight.warningFlags || [],
            doctorNotes: insight.doctorNotes || "",
            sources: insight.sources || [],
          },
        });
      }
    }

    // Update report with final status and health score
    await prisma.report.update({
      where: { id: reportId },
      data: {
        status: "COMPLETED",
        healthScore: insights.overallHealthScore || 0,
        aiSummary: insights.overallSummary || "",
      },
    });

    // Create notification for the user
    await prisma.notification.create({
      data: {
        userId: data.userId,
        type: "REPORT_READY",
        title: "Report Analysis Complete",
        message: `Your report is ready. Health Score: ${insights.overallHealthScore}/100`,
        linkUrl: `/dashboard/reports/${reportId}`,
      },
    });

    return {
      reportId,
      insightsCount: insights.insights?.length || 0,
      healthScore: insights.overallHealthScore || 0,
    };
  } catch (error) {
    await prisma.report.update({
      where: { id: reportId },
      data: { status: "ERROR" },
    });
    throw error;
  }
}

function getDemoInsights(parameters: any[]) {
  const abnormal = parameters.filter((p: any) => p.isAbnormal);
  const normalCount = parameters.length - abnormal.length;
  const score = Math.round((normalCount / Math.max(parameters.length, 1)) * 100);

  return {
    insights: abnormal.map((p: any) => ({
      parameterName: p.parameterName,
      severity: p.status === "CRITICAL" ? "CRITICAL" : "WARNING",
      summary: `${p.parameterName} is ${p.status.toLowerCase()}`,
      explanation: `Your ${p.parameterName} (${p.value} ${p.unit}) is outside the reference range.`,
      dietarySuggestions: [{ food: "Leafy greens", reason: "Rich in essential nutrients", quantity: "2 cups", frequency: "Daily" }],
      lifestyleSuggestions: [{ activity: "Exercise", description: "Moderate aerobic activity", duration: "30 min, 5x/week" }],
      supplementSuggestions: [],
      warningFlags: p.status === "CRITICAL" ? ["Seek medical attention"] : [],
      doctorNotes: "Consult your healthcare provider.",
    })),
    overallHealthScore: score,
    overallSummary: `${normalCount}/${parameters.length} parameters normal.`,
    priorityActions: abnormal.slice(0, 3).map((p: any) => `Address ${p.parameterName}`),
    disclaimer: "This is not medical advice. Consult a physician.",
  };
}

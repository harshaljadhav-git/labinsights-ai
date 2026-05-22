// apps/web/lib/demo-data.ts
import { ReportStatus, TestCategory } from "@labinsight/types";
import { addDays, subDays } from "date-fns";

const now = new Date();

export const demoUser = {
  id: "demo-user-1",
  name: "Jane Doe",
  email: "demo@example.com",
  role: "PATIENT",
};

export const demoReports = [
  {
    id: "rep-1",
    userId: demoUser.id,
    title: "Annual Comprehensive Blood Test",
    labName: "Quest Diagnostics",
    category: TestCategory.COMPREHENSIVE,
    status: ReportStatus.COMPLETED,
    testDate: subDays(now, 5),
    uploadedAt: subDays(now, 2),
    fileUrl: "/demo/report1.pdf",
    processingTimeMs: 4500,
  },
  {
    id: "rep-2",
    userId: demoUser.id,
    title: "Thyroid Panel Follow-up",
    labName: "LabCorp",
    category: TestCategory.THYROID_PANEL,
    status: ReportStatus.COMPLETED,
    testDate: subDays(now, 45),
    uploadedAt: subDays(now, 45),
    fileUrl: "/demo/report2.pdf",
    processingTimeMs: 3200,
  },
  {
    id: "rep-3",
    userId: demoUser.id,
    title: "Lipid Profile",
    labName: "Local Clinic",
    category: TestCategory.LIPID_PANEL,
    status: ReportStatus.AI_PROCESSING,
    testDate: subDays(now, 1),
    uploadedAt: subDays(now, 1),
    fileUrl: "/demo/report3.pdf",
    processingTimeMs: 0,
  },
];

export const demoParameters = [
  // Rep 1 (Comprehensive)
  { id: "p1", reportId: "rep-1", parameterName: "Hemoglobin", value: 11.2, unit: "g/dL", referenceMin: 12.0, referenceMax: 15.5, status: "LOW", category: "BLOOD_COUNT" },
  { id: "p2", reportId: "rep-1", parameterName: "RBC Count", value: 4.2, unit: "million/μL", referenceMin: 4.1, referenceMax: 5.1, status: "NORMAL", category: "BLOOD_COUNT" },
  { id: "p3", reportId: "rep-1", parameterName: "Vitamin D", value: 18.5, unit: "ng/mL", referenceMin: 30, referenceMax: 100, status: "CRITICAL", category: "VITAMINS_MINERALS" },
  { id: "p4", reportId: "rep-1", parameterName: "Fasting Glucose", value: 92, unit: "mg/dL", referenceMin: 70, referenceMax: 99, status: "NORMAL", category: "DIABETES" },
  { id: "p5", reportId: "rep-1", parameterName: "Total Cholesterol", value: 215, unit: "mg/dL", referenceMin: 0, referenceMax: 200, status: "HIGH", category: "LIPID_PANEL" },
  
  // Rep 2 (Thyroid)
  { id: "p6", reportId: "rep-2", parameterName: "TSH", value: 4.8, unit: "mIU/L", referenceMin: 0.4, referenceMax: 4.0, status: "HIGH", category: "THYROID_PANEL" },
  { id: "p7", reportId: "rep-2", parameterName: "Free T4", value: 1.1, unit: "ng/dL", referenceMin: 0.8, referenceMax: 1.8, status: "NORMAL", category: "THYROID_PANEL" },
];

export const demoInsights = [
  {
    id: "ins-1",
    reportId: "rep-1",
    parameterName: "Vitamin D",
    severity: "CRITICAL",
    summary: "Critically low Vitamin D levels",
    explanation: "Your Vitamin D level is 18.5 ng/mL, which indicates a deficiency. Vitamin D is essential for bone health, immune function, and mood regulation.",
    dietarySuggestions: [
      { food: "Fatty fish (salmon, tuna)", reason: "Naturally high in Vitamin D", quantity: "2-3 servings/week", frequency: "Weekly" },
      { food: "Fortified dairy or plant milks", reason: "Added Vitamin D for daily intake", quantity: "1 cup", frequency: "Daily" }
    ],
    lifestyleSuggestions: [
      { activity: "Sun exposure", description: "Get sensible sun exposure on arms and legs", duration: "15-20 mins, 3x/week" }
    ],
    supplementSuggestions: [
      { name: "Vitamin D3", dosage: "2000-4000 IU", timing: "With a meal containing fat", note: "Consult your doctor for a prescription-strength dose given your level." }
    ],
    warningFlags: ["Levels below 20 ng/mL are considered deficient and require medical attention."],
    doctorNotes: "Recommend discussing Vitamin D supplementation strategy with your primary care provider.",
    sources: [{ title: "NIH Office of Dietary Supplements - Vitamin D", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/" }]
  },
  {
    id: "ins-2",
    reportId: "rep-1",
    parameterName: "Total Cholesterol",
    severity: "WARNING",
    summary: "Slightly elevated Total Cholesterol",
    explanation: "Your Total Cholesterol is 215 mg/dL, which is borderline high. Managing this early can help prevent cardiovascular issues.",
    dietarySuggestions: [
      { food: "Oats and barley", reason: "Rich in soluble fiber which binds to cholesterol", quantity: "1 bowl", frequency: "Daily" },
      { food: "Nuts (almonds, walnuts)", reason: "Contains healthy fats that improve cholesterol profile", quantity: "1 handful", frequency: "Daily" }
    ],
    lifestyleSuggestions: [
      { activity: "Aerobic exercise", description: "Brisk walking, cycling, or swimming", duration: "30 mins, 5x/week" }
    ],
    supplementSuggestions: [],
    warningFlags: [],
    doctorNotes: "Monitor and re-test in 6 months.",
    sources: []
  }
];

export const demoNotifications = [
  {
    id: "notif-1",
    userId: demoUser.id,
    type: "REPORT_READY",
    title: "Report Processing Complete",
    message: "Your Annual Comprehensive Blood Test is ready for review.",
    isRead: false,
    createdAt: subDays(now, 1),
    linkUrl: "/dashboard/reports/rep-1"
  },
  {
    id: "notif-2",
    userId: demoUser.id,
    type: "CRITICAL_ALERT",
    title: "Critical Parameter Detected",
    message: "We found a critical value (Vitamin D) in your recent report.",
    isRead: false,
    createdAt: subDays(now, 1),
    linkUrl: "/dashboard/reports/rep-1"
  }
];

export const getHealthScore = (reportId: string) => {
  const params = demoParameters.filter(p => p.reportId === reportId);
  if (params.length === 0) return 0;
  const normalCount = params.filter(p => p.status === "NORMAL").length;
  return Math.round((normalCount / params.length) * 100);
};

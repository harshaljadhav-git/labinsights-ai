"use client";

import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { 
  ArrowLeft, FileText, Download, Share2, AlertCircle, 
  CheckCircle2, Activity, HelpCircle, ChevronDown, ChevronUp, Beaker
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { demoReports, demoParameters, demoInsights, getHealthScore } from "@/lib/demo-data";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";

export default function ReportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const reportId = params.id as string;
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);

  const report = demoReports.find(r => r.id === reportId);
  const parameters = demoParameters.filter(p => p.reportId === reportId);
  const insights = demoInsights.filter(i => i.reportId === reportId);
  const healthScore = getHealthScore(reportId);

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] animate-in fade-in">
        <FileText className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Report Not Found</h2>
        <p className="text-muted-foreground mb-6">The report you are looking for does not exist or you don't have access.</p>
        <Button onClick={() => router.push("/dashboard/reports")}>Back to Reports</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in pb-20">
      {/* Header Actions */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <button onClick={() => router.push("/dashboard/reports")} className="flex items-center gap-1 hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to reports
        </button>
      </div>

      {/* Report Header Card */}
      <div className="glass-card p-6 md:p-8 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
          <div className="flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shrink-0 shadow-glow-brand">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white">
                  {report.title}
                </h1>
                <Badge variant="outline" className={report.status === "COMPLETED" ? "badge-normal" : "badge-processing"}>
                  {report.status}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Beaker className="w-4 h-4" /> {report.labName}</span>
                <span>•</span>
                <span>Date: {format(new Date(report.testDate), "MMMM dd, yyyy")}</span>
                <span>•</span>
                <span>Category: {report.category.replace("_", " ")}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" className="gap-2">
              <Share2 className="w-4 h-4" /> Share
            </Button>
            <Button className="gap-2 bg-brand-600 hover:bg-brand-700 text-white">
              <Download className="w-4 h-4" /> Download PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="md:col-span-2 space-y-6">
          
          {/* AI Insights Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-500" /> AI Health Insights
            </h2>
            
            {insights.length > 0 ? (
              <div className="space-y-4 stagger-children">
                {insights.map((insight) => (
                  <Card key={insight.id} className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow">
                    <div 
                      className="p-5 cursor-pointer flex items-start gap-4"
                      onClick={() => setExpandedInsight(expandedInsight === insight.id ? null : insight.id)}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        insight.severity === 'CRITICAL' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30'
                      }`}>
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-lg">{insight.summary}</h3>
                          {expandedInsight === insight.id ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed pr-8 line-clamp-2">
                          {insight.explanation}
                        </p>
                      </div>
                    </div>

                    {expandedInsight === insight.id && (
                      <div className="px-5 pb-5 pt-2 border-t border-border bg-muted/20 animate-in slide-in-from-top-2">
                        <div className="grid sm:grid-cols-2 gap-6 mt-4">
                          {insight.dietarySuggestions.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Dietary Suggestions
                              </h4>
                              <ul className="space-y-3">
                                {insight.dietarySuggestions.map((ds, idx) => (
                                  <li key={idx} className="text-sm">
                                    <div className="font-medium">{ds.food}</div>
                                    <div className="text-muted-foreground text-xs mt-0.5">{ds.reason}</div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {insight.lifestyleSuggestions.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-500" /> Lifestyle Changes
                              </h4>
                              <ul className="space-y-3">
                                {insight.lifestyleSuggestions.map((ls, idx) => (
                                  <li key={idx} className="text-sm">
                                    <div className="font-medium">{ls.activity}</div>
                                    <div className="text-muted-foreground text-xs mt-0.5">{ls.description}</div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        
                        {insight.warningFlags.length > 0 && (
                          <div className="mt-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg text-sm text-red-800 dark:text-red-400 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <div>{insight.warningFlags[0]}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                <h3 className="font-semibold text-emerald-900 dark:text-emerald-400">All Parameters Normal</h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-500/80 mt-1">No critical insights generated for this report.</p>
              </Card>
            )}
          </div>

          {/* Extracted Parameters Table */}
          <div className="space-y-4 pt-4">
            <h2 className="text-xl font-bold">Extracted Parameters</h2>
            <Card className="overflow-hidden border-border/50 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Parameter</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground text-right">Value</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground text-right">Ref. Range</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground text-center">Status</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground w-1/4 hidden sm:table-cell">Visual Range</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {parameters.map((param) => {
                      // Calculate position for visual range bar
                      let percent = 0;
                      if (param.referenceMin && param.referenceMax) {
                        const range = param.referenceMax - param.referenceMin;
                        const val = param.value - param.referenceMin;
                        percent = Math.max(0, Math.min(100, (val / range) * 100));
                      }
                      
                      const isAbnormal = param.status !== "NORMAL";

                      return (
                        <tr key={param.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-4 font-medium">{param.parameterName}</td>
                          <td className={`px-4 py-4 text-right font-semibold ${isAbnormal ? 'text-destructive' : ''}`}>
                            {param.value} <span className="text-xs text-muted-foreground font-normal">{param.unit}</span>
                          </td>
                          <td className="px-4 py-4 text-right text-muted-foreground text-xs">
                            {param.referenceMin} - {param.referenceMax}
                          </td>
                          <td className="px-4 py-4 text-center">
                            <Badge variant="outline" className={
                              param.status === "NORMAL" ? "badge-normal" : 
                              param.status === "CRITICAL" ? "badge-critical" : "badge-high"
                            }>
                              {param.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 hidden sm:table-cell">
                            {param.referenceMin && param.referenceMax ? (
                              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden relative">
                                <div className="absolute top-0 bottom-0 left-[10%] right-[10%] bg-emerald-500/20" />
                                <div 
                                  className={`absolute top-0 bottom-0 w-2 -ml-1 rounded-full ${isAbnormal ? 'bg-destructive z-10' : 'bg-emerald-500'}`}
                                  style={{ left: `${10 + (percent * 0.8)}%` }}
                                />
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">N/A</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-6">
          {/* Health Score */}
          <Card className="border-border/50 shadow-sm text-center p-6">
            <h3 className="font-semibold text-muted-foreground mb-6">Overall Health Score</h3>
            <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
              {/* SVG Ring Background */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted opacity-20" />
                <circle 
                  cx="50" cy="50" r="45" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  strokeLinecap="round"
                  strokeDasharray={`${healthScore * 2.827} 282.7`}
                  className={healthScore > 80 ? "text-emerald-500" : healthScore > 50 ? "text-amber-500" : "text-red-500"} 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{healthScore}</span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Based on the ratio of normal to abnormal parameters in this report.
            </p>
          </Card>

          {/* Details Card */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Report Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Processing Time</div>
                <div className="text-sm font-medium">{(report.processingTimeMs / 1000).toFixed(1)}s (Document AI)</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Parameters Extracted</div>
                <div className="text-sm font-medium">{parameters.length} total</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Upload Date</div>
                <div className="text-sm font-medium">{format(new Date(report.uploadedAt), "MMM dd, yyyy h:mm a")}</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

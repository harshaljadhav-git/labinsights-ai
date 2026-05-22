"use client";

import { useState } from "react";
import { BrainCircuit, AlertCircle, Info, ChevronDown, ChevronUp, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { demoInsights, demoReports } from "@/lib/demo-data";

export default function InsightsPage() {
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allInsights = demoInsights.map((insight) => {
    const report = demoReports.find((r) => r.id === insight.reportId);
    return { ...insight, reportTitle: report?.title || "Unknown Report" };
  });

  const filtered = severityFilter === "ALL"
    ? allInsights
    : allInsights.filter((i) => i.severity === severityFilter);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white flex items-center gap-3">
            <BrainCircuit className="w-8 h-8 text-brand-500" />
            Health Insights
          </h1>
          <p className="text-muted-foreground mt-1">
            AI-generated health recommendations from all your lab reports.
          </p>
        </div>
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter by severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Severities</SelectItem>
            <SelectItem value="CRITICAL">Critical</SelectItem>
            <SelectItem value="WARNING">Warning</SelectItem>
            <SelectItem value="INFO">Info</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <div>
              <div className="text-2xl font-bold text-red-700 dark:text-red-400">
                {allInsights.filter((i) => i.severity === "CRITICAL").length}
              </div>
              <div className="text-xs text-red-600 dark:text-red-500">Critical</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-2xl font-bold text-amber-700 dark:text-amber-400">
                {allInsights.filter((i) => i.severity === "WARNING").length}
              </div>
              <div className="text-xs text-amber-600 dark:text-amber-500">Warning</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4 flex items-center gap-3">
            <Info className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                {allInsights.filter((i) => i.severity === "INFO").length}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-500">Info</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map((insight) => (
            <Card key={insight.id} className="overflow-hidden border-border/50 hover:shadow-md transition-shadow">
              <div
                className="p-5 cursor-pointer flex items-start gap-4"
                onClick={() => setExpandedId(expandedId === insight.id ? null : insight.id)}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  insight.severity === "CRITICAL"
                    ? "bg-red-100 text-red-600 dark:bg-red-900/30"
                    : "bg-amber-100 text-amber-600 dark:bg-amber-900/30"
                }`}>
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold">{insight.summary}</h3>
                    <Badge variant="outline" className={
                      insight.severity === "CRITICAL" ? "badge-critical" : "badge-high"
                    }>
                      {insight.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From: {insight.reportTitle}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{insight.explanation}</p>
                </div>
                {expandedId === insight.id ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                )}
              </div>

              {expandedId === insight.id && (
                <div className="px-5 pb-5 border-t border-border bg-muted/20 animate-in">
                  <div className="grid sm:grid-cols-2 gap-6 mt-4">
                    {insight.dietarySuggestions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Dietary Suggestions
                        </h4>
                        <ul className="space-y-2">
                          {insight.dietarySuggestions.map((ds: any, idx: number) => (
                            <li key={idx} className="text-sm">
                              <span className="font-medium">{ds.food}</span>
                              <span className="text-muted-foreground"> — {ds.reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {insight.lifestyleSuggestions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500" /> Lifestyle
                        </h4>
                        <ul className="space-y-2">
                          {insight.lifestyleSuggestions.map((ls: any, idx: number) => (
                            <li key={idx} className="text-sm">
                              <span className="font-medium">{ls.activity}</span>
                              <span className="text-muted-foreground"> — {ls.duration}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  {insight.warningFlags.length > 0 && (
                    <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                      ⚠️ {insight.warningFlags[0]}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))
        ) : (
          <Card className="p-12 text-center">
            <BrainCircuit className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-medium text-lg mb-1">No insights found</h3>
            <p className="text-muted-foreground text-sm">Upload a lab report to get AI-powered health insights.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
} from "recharts";

// Demo trend data for multiple parameters over time
const trendData: Record<string, { date: string; value: number; refMin: number; refMax: number }[]> = {
  Hemoglobin: [
    { date: "Jan 2025", value: 10.5, refMin: 12.0, refMax: 15.5 },
    { date: "Apr 2025", value: 10.8, refMin: 12.0, refMax: 15.5 },
    { date: "Jul 2025", value: 11.2, refMin: 12.0, refMax: 15.5 },
    { date: "Oct 2025", value: 11.9, refMin: 12.0, refMax: 15.5 },
    { date: "Jan 2026", value: 12.3, refMin: 12.0, refMax: 15.5 },
    { date: "May 2026", value: 11.2, refMin: 12.0, refMax: 15.5 },
  ],
  "Vitamin D": [
    { date: "Jan 2025", value: 12, refMin: 30, refMax: 100 },
    { date: "Apr 2025", value: 15, refMin: 30, refMax: 100 },
    { date: "Jul 2025", value: 28, refMin: 30, refMax: 100 },
    { date: "Oct 2025", value: 35, refMin: 30, refMax: 100 },
    { date: "Jan 2026", value: 22, refMin: 30, refMax: 100 },
    { date: "May 2026", value: 18.5, refMin: 30, refMax: 100 },
  ],
  "Total Cholesterol": [
    { date: "Jan 2025", value: 230, refMin: 0, refMax: 200 },
    { date: "Apr 2025", value: 225, refMin: 0, refMax: 200 },
    { date: "Jul 2025", value: 218, refMin: 0, refMax: 200 },
    { date: "Oct 2025", value: 210, refMin: 0, refMax: 200 },
    { date: "Jan 2026", value: 205, refMin: 0, refMax: 200 },
    { date: "May 2026", value: 215, refMin: 0, refMax: 200 },
  ],
  TSH: [
    { date: "Jan 2025", value: 5.2, refMin: 0.4, refMax: 4.0 },
    { date: "Apr 2025", value: 4.8, refMin: 0.4, refMax: 4.0 },
    { date: "Jul 2025", value: 4.2, refMin: 0.4, refMax: 4.0 },
    { date: "Oct 2025", value: 3.9, refMin: 0.4, refMax: 4.0 },
    { date: "Jan 2026", value: 3.5, refMin: 0.4, refMax: 4.0 },
    { date: "May 2026", value: 4.8, refMin: 0.4, refMax: 4.0 },
  ],
  "Fasting Glucose": [
    { date: "Jan 2025", value: 88, refMin: 70, refMax: 99 },
    { date: "Apr 2025", value: 90, refMin: 70, refMax: 99 },
    { date: "Jul 2025", value: 92, refMin: 70, refMax: 99 },
    { date: "Oct 2025", value: 91, refMin: 70, refMax: 99 },
    { date: "Jan 2026", value: 94, refMin: 70, refMax: 99 },
    { date: "May 2026", value: 92, refMin: 70, refMax: 99 },
  ],
};

const parameterOptions = Object.keys(trendData);

export default function TrendsPage() {
  const [selectedParam, setSelectedParam] = useState("Hemoglobin");

  const data = trendData[selectedParam] || [];
  const latestValue = data.length > 0 ? data[data.length - 1].value : 0;
  const previousValue = data.length > 1 ? data[data.length - 2].value : latestValue;
  const refMin = data.length > 0 ? data[0].refMin : 0;
  const refMax = data.length > 0 ? data[0].refMax : 0;
  const change = latestValue - previousValue;
  const changePercent = previousValue > 0 ? ((change / previousValue) * 100).toFixed(1) : "0";
  const isInRange = latestValue >= refMin && latestValue <= refMax;

  const unit = useMemo(() => {
    const units: Record<string, string> = {
      Hemoglobin: "g/dL",
      "Vitamin D": "ng/mL",
      "Total Cholesterol": "mg/dL",
      TSH: "mIU/L",
      "Fasting Glucose": "mg/dL",
    };
    return units[selectedParam] || "";
  }, [selectedParam]);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-brand-500" />
            Health Trends
          </h1>
          <p className="text-muted-foreground mt-1">
            Track how your parameters change over time.
          </p>
        </div>
        <Select value={selectedParam} onValueChange={setSelectedParam}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {parameterOptions.map((param) => (
              <SelectItem key={param} value={param}>{param}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground mb-1">Current Value</div>
            <div className="text-2xl font-bold">
              {latestValue} <span className="text-sm font-normal text-muted-foreground">{unit}</span>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground mb-1">Change</div>
            <div className="flex items-center gap-2">
              {change > 0 ? (
                <TrendingUp className="w-4 h-4 text-amber-500" />
              ) : change < 0 ? (
                <TrendingDown className="w-4 h-4 text-emerald-500" />
              ) : (
                <Minus className="w-4 h-4 text-muted-foreground" />
              )}
              <span className="text-2xl font-bold">
                {change > 0 ? "+" : ""}{change.toFixed(1)}
              </span>
              <span className="text-xs text-muted-foreground">({changePercent}%)</span>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground mb-1">Reference Range</div>
            <div className="text-2xl font-bold">{refMin} — {refMax}</div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground mb-1">Status</div>
            <Badge className={isInRange ? "badge-normal" : "badge-high"}>
              {isInRange ? "Within Range" : "Out of Range"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">{selectedParam} Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                <defs>
                  <linearGradient id="colorRef" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={{ stroke: "hsl(var(--border))" }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  axisLine={{ stroke: "hsl(var(--border))" }}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "13px",
                  }}
                />
                {refMin > 0 && (
                  <ReferenceLine
                    y={refMin}
                    stroke="#10b981"
                    strokeDasharray="6 4"
                    label={{ value: `Min: ${refMin}`, fill: "#10b981", fontSize: 11, position: "right" }}
                  />
                )}
                <ReferenceLine
                  y={refMax}
                  stroke="#10b981"
                  strokeDasharray="6 4"
                  label={{ value: `Max: ${refMax}`, fill: "#10b981", fontSize: 11, position: "right" }}
                />
                {/* Reference range band */}
                <Area
                  type="monotone"
                  dataKey="refMax"
                  stroke="none"
                  fill="url(#colorRef)"
                  fillOpacity={1}
                />
                {/* Actual value line */}
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#0d9488"
                  strokeWidth={3}
                  dot={{ fill: "#0d9488", strokeWidth: 2, r: 5, stroke: "#fff" }}
                  activeDot={{ r: 7, strokeWidth: 2, stroke: "#0d9488", fill: "#fff" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Data Points Table */}
      <Card className="glass-card overflow-hidden">
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">Historical Data</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-3 text-muted-foreground font-medium">Date</th>
                <th className="text-right px-6 py-3 text-muted-foreground font-medium">Value ({unit})</th>
                <th className="text-right px-6 py-3 text-muted-foreground font-medium">Ref Range</th>
                <th className="text-center px-6 py-3 text-muted-foreground font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((point, idx) => {
                const inRange = point.value >= point.refMin && point.value <= point.refMax;
                return (
                  <tr key={idx} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3">{point.date}</td>
                    <td className={`px-6 py-3 text-right font-semibold ${!inRange ? "text-destructive" : ""}`}>
                      {point.value}
                    </td>
                    <td className="px-6 py-3 text-right text-muted-foreground">
                      {point.refMin} — {point.refMax}
                    </td>
                    <td className="px-6 py-3 text-center">
                      <Badge variant="outline" className={inRange ? "badge-normal" : "badge-high"}>
                        {inRange ? "Normal" : "Abnormal"}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

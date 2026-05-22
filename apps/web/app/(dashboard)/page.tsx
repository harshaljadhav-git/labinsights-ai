"use client";

import { useSession } from "next-auth/react";
import { FileText, Activity, AlertCircle, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demoReports, demoParameters, demoInsights } from "@/lib/demo-data";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function DashboardOverviewPage() {
  const { data: session } = useSession();

  // Calculate metrics
  const totalReports = demoReports.length;
  const abnormalParams = demoParameters.filter((p) => p.isAbnormal || p.status !== "NORMAL").length;
  const daysSinceLastTest = demoReports.length > 0 
    ? Math.floor((new Date().getTime() - new Date(demoReports[0].testDate).getTime()) / (1000 * 3600 * 24))
    : 0;
  const activeAlerts = demoInsights.filter(i => i.severity === "CRITICAL" || i.severity === "WARNING").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white">
          Good morning, {session?.user?.name?.split(" ")[0] || "User"}
        </h1>
        <p className="text-muted-foreground mt-2">
          Here is an overview of your health metrics and latest lab reports.
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        <MetricCard
          title="Total Reports"
          value={totalReports}
          icon={FileText}
          description="All uploaded lab reports"
          color="text-blue-500"
          bg="bg-blue-50 dark:bg-blue-900/20"
        />
        <MetricCard
          title="Abnormal Markers"
          value={abnormalParams}
          icon={Activity}
          description="Parameters outside normal range"
          color="text-amber-500"
          bg="bg-amber-50 dark:bg-amber-900/20"
        />
        <MetricCard
          title="Active Alerts"
          value={activeAlerts}
          icon={AlertCircle}
          description="Requires attention"
          color="text-red-500"
          bg="bg-red-50 dark:bg-red-900/20"
        />
        <MetricCard
          title="Days Since Last Test"
          value={daysSinceLastTest}
          icon={Calendar}
          description="Last test: Comprehensive Panel"
          color="text-emerald-500"
          bg="bg-emerald-50 dark:bg-emerald-900/20"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 animate-in-delay-2">
        {/* Recent Reports */}
        <Card className="col-span-1 lg:col-span-4 glass-card border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold">Recent Reports</CardTitle>
            <Link href="/dashboard/reports" className="text-sm text-brand-600 hover:text-brand-500 hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {demoReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/50 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-foreground">{report.title}</h4>
                      <p className="text-xs text-muted-foreground">{report.labName} • {formatDistanceToNow(new Date(report.testDate), { addSuffix: true })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className={
                      report.status === "COMPLETED" ? "badge-normal" : "badge-processing"
                    }>
                      {report.status.replace("_", " ")}
                    </Badge>
                    <Link href={`/dashboard/reports/${report.id}`}>
                      <Button variant="ghost" size="sm">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Active Alerts */}
        <Card className="col-span-1 lg:col-span-3 glass-card border-border/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Action Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {demoInsights.map((insight) => (
                <div key={insight.id} className="p-4 rounded-xl border border-border bg-card/50 flex gap-4 items-start">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    insight.severity === 'CRITICAL' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                  }`}>
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-foreground mb-1">{insight.summary}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{insight.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, description, color, bg }: any) {
  return (
    <Card className="metric-card overflow-hidden relative">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${bg} opacity-50 blur-2xl pointer-events-none`} />
      <CardHeader className="flex flex-row items-center justify-between pb-2 p-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${color}`} />
        </div>
      </CardHeader>
      <CardContent className="p-0 pt-4">
        <div className="text-3xl font-bold text-foreground">
          {value}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

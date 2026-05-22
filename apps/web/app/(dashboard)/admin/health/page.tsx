"use client";

import { Activity, Server, Database, Cpu, HardDrive, Wifi, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const services = [
  { name: "Next.js Web App", status: "healthy", uptime: "99.98%", icon: Server, latency: "12ms" },
  { name: "PostgreSQL Database", status: "healthy", uptime: "99.99%", icon: Database, latency: "3ms" },
  { name: "Redis Cache", status: "healthy", uptime: "100%", icon: HardDrive, latency: "1ms" },
  { name: "BullMQ Worker", status: "healthy", uptime: "99.95%", icon: Cpu, latency: "N/A" },
  { name: "Google Document AI", status: "healthy", uptime: "99.9%", icon: Wifi, latency: "850ms" },
  { name: "Anthropic Claude API", status: "healthy", uptime: "99.8%", icon: Wifi, latency: "1.2s" },
];

const queueStats = {
  ocr: { waiting: 0, active: 1, completed: 342, failed: 2 },
  ai: { waiting: 1, active: 0, completed: 340, failed: 1 },
};

export default function SystemHealthPage() {
  const allHealthy = services.every((s) => s.status === "healthy");

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white flex items-center gap-3">
          <Activity className="w-8 h-8 text-brand-500" />
          System Health
        </h1>
        <p className="text-muted-foreground mt-1">
          Monitor service status, queue metrics, and API health.
        </p>
      </div>

      {/* Overall Status */}
      <Card className={`glass-card border-2 ${allHealthy ? "border-emerald-500/30" : "border-red-500/30"}`}>
        <CardContent className="p-6 flex items-center gap-4">
          {allHealthy ? (
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          ) : (
            <XCircle className="w-10 h-10 text-red-500" />
          )}
          <div>
            <h2 className="text-xl font-bold">{allHealthy ? "All Systems Operational" : "Issues Detected"}</h2>
            <p className="text-sm text-muted-foreground">Last checked: just now</p>
          </div>
        </CardContent>
      </Card>

      {/* Services Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((service) => (
          <Card key={service.name} className="glass-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <service.icon className="w-5 h-5 text-foreground" />
                  </div>
                  <h3 className="font-medium text-sm">{service.name}</h3>
                </div>
                <Badge variant="outline" className={service.status === "healthy" ? "badge-normal" : "badge-critical"}>
                  {service.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Uptime</span>
                  <div className="font-semibold mt-0.5">{service.uptime}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Latency</span>
                  <div className="font-semibold mt-0.5">{service.latency}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Queue Stats */}
      <div className="grid sm:grid-cols-2 gap-6">
        {Object.entries(queueStats).map(([name, stats]) => (
          <Card key={name} className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg capitalize">{name} Queue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-amber-500">{stats.waiting}</div>
                  <div className="text-xs text-muted-foreground">Waiting</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-blue-500">{stats.active}</div>
                  <div className="text-xs text-muted-foreground">Active</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-emerald-500">{stats.completed}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <div className="text-2xl font-bold text-red-500">{stats.failed}</div>
                  <div className="text-xs text-muted-foreground">Failed</div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Success Rate</span>
                  <span className="font-medium">
                    {((stats.completed / (stats.completed + stats.failed)) * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress
                  value={(stats.completed / (stats.completed + stats.failed)) * 100}
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

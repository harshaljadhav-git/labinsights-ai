"use client";

import { Shield, Users, FileText, Activity, AlertCircle, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const adminStats = [
  { title: "Total Users", value: 128, icon: Users, change: "+12 this month", color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
  { title: "Total Reports", value: 384, icon: FileText, change: "+45 this month", color: "text-brand-500", bg: "bg-brand-50 dark:bg-brand-900/20" },
  { title: "Processing Queue", value: 2, icon: Activity, change: "2 active jobs", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
  { title: "System Errors (24h)", value: 0, icon: AlertCircle, change: "All systems healthy", color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
];

export default function AdminPage() {
  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white flex items-center gap-3">
          <Shield className="w-8 h-8 text-brand-500" />
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          System overview and administration controls.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        {adminStats.map(({ title, value, icon: Icon, change, color, bg }) => (
          <Card key={title} className="metric-card overflow-hidden relative">
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${bg} opacity-50 blur-2xl pointer-events-none`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </CardHeader>
            <CardContent className="p-0 pt-4">
              <div className="text-3xl font-bold">{value}</div>
              <p className="text-xs text-muted-foreground mt-1">{change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="glass-card p-6 hover:shadow-glow-brand transition-all cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">User Management</h3>
              <p className="text-sm text-muted-foreground">View, edit, and manage user accounts and roles</p>
            </div>
          </div>
        </Card>
        <Card className="glass-card p-6 hover:shadow-glow-brand transition-all cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">System Health</h3>
              <p className="text-sm text-muted-foreground">Monitor queue status, error rates, and API health</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Recent System Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { time: "2 mins ago", event: "Report processed", user: "user123@gmail.com", status: "success" },
              { time: "15 mins ago", event: "New user registered", user: "jane.doe@email.com", status: "info" },
              { time: "1 hour ago", event: "AI insights generated", user: "patient42@lab.com", status: "success" },
              { time: "3 hours ago", event: "System health check", user: "system", status: "info" },
            ].map((activity, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${activity.status === "success" ? "bg-emerald-500" : "bg-blue-500"}`} />
                  <div>
                    <div className="text-sm font-medium">{activity.event}</div>
                    <div className="text-xs text-muted-foreground">{activity.user}</div>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

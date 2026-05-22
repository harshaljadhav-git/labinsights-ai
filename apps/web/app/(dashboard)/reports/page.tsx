"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { FileText, Search, Filter, Plus, FileOutput, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { demoReports } from "@/lib/demo-data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ReportsListPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredReports = demoReports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(search.toLowerCase()) || 
                          report.labName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || report.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white">
            My Reports
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage and view all your uploaded lab reports.
          </p>
        </div>
        <Link href="/dashboard/reports/upload">
          <Button className="bg-brand-600 hover:bg-brand-700 text-white gap-2">
            <Plus className="w-4 h-4" />
            Upload New Report
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by title or lab name..." 
            className="pl-9 bg-card"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px] bg-card">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="AI_PROCESSING">Processing</SelectItem>
              <SelectItem value="ERROR">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card/50 border border-border rounded-xl overflow-hidden glass-card">
        {filteredReports.length > 0 ? (
          <div className="divide-y divide-border">
            {filteredReports.map((report) => (
              <div key={report.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6 text-brand-600 dark:text-brand-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-lg mb-1">{report.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                      <span>{report.labName}</span>
                      <span className="hidden sm:inline">•</span>
                      <span>Test Date: {format(new Date(report.testDate), "MMM dd, yyyy")}</span>
                      <span className="hidden sm:inline">•</span>
                      <span>Category: {report.category.replace("_", " ")}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <Badge variant="outline" className={
                    report.status === "COMPLETED" ? "badge-normal" : "badge-processing"
                  }>
                    {report.status.replace("_", " ")}
                  </Badge>
                  <Link href={`/dashboard/reports/${report.id}`}>
                    <Button variant="ghost" size="icon" className="hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-900/30">
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <FileOutput className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">No reports found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6">
              {search || statusFilter !== "ALL" 
                ? "Try adjusting your filters to find what you're looking for." 
                : "You haven't uploaded any lab reports yet. Upload your first report to get started."}
            </p>
            {!(search || statusFilter !== "ALL") && (
              <Link href="/dashboard/reports/upload">
                <Button variant="outline">Upload Report</Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

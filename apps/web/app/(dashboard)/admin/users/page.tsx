"use client";

import { useState } from "react";
import { Users, Search, MoreHorizontal, Shield, UserCheck, UserX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getInitials } from "@/lib/utils";

const demoUsers = [
  { id: "1", name: "Jane Doe", email: "jane@example.com", role: "PATIENT", status: "active", reports: 5, joinedAt: "2025-11-20" },
  { id: "2", name: "Dr. Smith", email: "dr.smith@hospital.com", role: "DOCTOR", status: "active", reports: 0, joinedAt: "2025-12-01" },
  { id: "3", name: "Lab Admin", email: "admin@labcorp.com", role: "LAB_ADMIN", status: "active", reports: 0, joinedAt: "2025-10-15" },
  { id: "4", name: "John Patient", email: "john@email.com", role: "PATIENT", status: "active", reports: 3, joinedAt: "2026-01-10" },
  { id: "5", name: "Inactive User", email: "inactive@email.com", role: "PATIENT", status: "suspended", reports: 1, joinedAt: "2025-08-20" },
];

const roleColors: Record<string, string> = {
  PATIENT: "badge-normal",
  DOCTOR: "badge-processing",
  LAB_ADMIN: "badge-high",
  SUPER_ADMIN: "badge-critical",
};

export default function UsersAdminPage() {
  const [search, setSearch] = useState("");

  const filtered = demoUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-navy-900 dark:text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-brand-500" />
          User Management
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage user accounts, roles, and permissions.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <UserCheck className="w-5 h-5 text-emerald-500" />
            <div>
              <div className="text-2xl font-bold">{demoUsers.filter((u) => u.status === "active").length}</div>
              <div className="text-xs text-muted-foreground">Active</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <UserX className="w-5 h-5 text-red-500" />
            <div>
              <div className="text-2xl font-bold">{demoUsers.filter((u) => u.status === "suspended").length}</div>
              <div className="text-xs text-muted-foreground">Suspended</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <Shield className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-2xl font-bold">{demoUsers.filter((u) => u.role !== "PATIENT").length}</div>
              <div className="text-xs text-muted-foreground">Staff</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Users Table */}
      <Card className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-muted-foreground">User</th>
                <th className="text-left px-6 py-3 font-medium text-muted-foreground">Role</th>
                <th className="text-center px-6 py-3 font-medium text-muted-foreground">Reports</th>
                <th className="text-center px-6 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-right px-6 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarFallback className="bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300 text-xs">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={roleColors[user.role] || ""}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-center">{user.reports}</td>
                  <td className="px-6 py-4 text-center">
                    <Badge variant="outline" className={user.status === "active" ? "badge-normal" : "badge-critical"}>
                      {user.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem>Change Role</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          {user.status === "active" ? "Suspend" : "Activate"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Upload,
  BrainCircuit,
  TrendingUp,
  Users,
  Activity,
  Heart,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navGroups = [
    {
      title: "Overview",
      items: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      title: "Reports",
      items: [
        { name: "All Reports", href: "/dashboard/reports", icon: FileText },
        { name: "Upload New", href: "/dashboard/reports/upload", icon: Upload },
      ],
    },
    {
      title: "Analysis",
      items: [
        { name: "Health Insights", href: "/dashboard/insights", icon: BrainCircuit },
        { name: "Trends", href: "/dashboard/trends", icon: TrendingUp },
      ],
    },
  ];

  const adminGroup = {
    title: "Administration",
    items: [
      { name: "Users", href: "/dashboard/admin/users", icon: Users },
      { name: "System Health", href: "/dashboard/admin/health", icon: Activity },
    ],
  };

  const isAdmin = session?.user?.role === "LAB_ADMIN" || session?.user?.role === "SUPER_ADMIN";

  return (
    <div
      className={cn(
        "relative flex flex-col h-screen border-r border-border bg-card/50 backdrop-blur-xl transition-all duration-300 z-20",
        isCollapsed ? "w-[72px]" : "w-64"
      )}
    >
      {/* Brand */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border shrink-0">
        <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shrink-0 shadow-glow-brand">
            <Heart className="w-4 h-4 text-white" />
          </div>
          {!isCollapsed && (
            <span className="text-lg font-bold gradient-text whitespace-nowrap animate-in fade-in">
              LabInsight
            </span>
          )}
        </Link>
        {!isCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 text-muted-foreground hover:bg-muted"
            onClick={() => setIsCollapsed(true)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        )}
        {isCollapsed && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute -right-3 top-5 w-6 h-6 rounded-full border border-border bg-background shadow-md"
            onClick={() => setIsCollapsed(false)}
          >
            <ChevronRight className="w-3 h-3" />
          </Button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        <div className="space-y-6 px-3">
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {group.title}
                </div>
              )}
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={isCollapsed ? item.name : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group",
                      isActive
                        ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400 font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      isCollapsed && "justify-center px-0"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "w-5 h-5 shrink-0",
                        isActive ? "text-brand-600 dark:text-brand-400" : "group-hover:text-foreground"
                      )}
                    />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          ))}

          {isAdmin && (
            <div className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {adminGroup.title}
                </div>
              )}
              {adminGroup.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={isCollapsed ? item.name : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group",
                      isActive
                        ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400 font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      isCollapsed && "justify-center px-0"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "w-5 h-5 shrink-0",
                        isActive ? "text-brand-600 dark:text-brand-400" : "group-hover:text-foreground"
                      )}
                    />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-border shrink-0">
        <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-3")}>
          <Avatar className="w-9 h-9 border border-border">
            <AvatarImage src={session?.user?.image || ""} />
            <AvatarFallback className="bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300">
              {getInitials(session?.user?.name || "User")}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0 overflow-hidden">
              <div className="text-sm font-medium text-foreground truncate">
                {session?.user?.name || "User"}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {session?.user?.email || "demo@example.com"}
              </div>
            </div>
          )}
          {!isCollapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

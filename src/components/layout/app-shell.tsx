"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  BarChart3,
  CalendarDays,
  Clock,
  Flame,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Settings,
  Square,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/planner", label: "Day-Wise Planner", icon: ListTodo },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/weekend-recovery", label: "Weekend Recovery", icon: RefreshCw },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

function formatTimerClock(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function AppShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const {
    metrics,
    reschedulePreview,
    timer,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopAndSaveTimer,
    discardTimer,
    toasts,
    dismissToast,
  } = useWorkspace();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const recoveryBadgeCount =
    reschedulePreview.assignments.length +
    reschedulePreview.overflowTasks.length +
    reschedulePreview.postSundayTasks.length;

  return (
    <div className="min-h-screen flex bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border)] bg-[var(--card)]">
        <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[var(--border)]">
          <div className="h-8 w-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 flex items-center justify-center shrink-0">
            <Terminal className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">GSoC 2027</div>
            <div className="text-[11px] text-[var(--muted-foreground)] truncate">
              C++ Prep Tracker
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === "/weekend-recovery" && recoveryBadgeCount > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                      active
                        ? "bg-white/20 text-white dark:bg-black/20 dark:text-black"
                        : "bg-orange-500/15 text-orange-600 dark:text-orange-300"
                    )}
                  >
                    {recoveryBadgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border)] space-y-3">
          <div className="rounded-lg bg-[var(--muted)]/60 p-3 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--muted-foreground)]">Overall</span>
              <span className="font-semibold">{metrics.overallProgressPct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${metrics.overallProgressPct}%` }}
              />
            </div>
            <div className="text-[11px] text-[var(--muted-foreground)]">
              {metrics.completedTasks} / {metrics.totalTasks} tasks done
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="text-xs font-medium truncate">{userEmail}</div>
              <div className="text-[11px] text-[var(--muted-foreground)]">
                Asia/Kolkata
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[var(--card)] border-r border-[var(--border)] h-full flex flex-col p-4 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4" />
                <span className="font-semibold text-sm">GSoC 2027 Tracker</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                        : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.href === "/weekend-recovery" && recoveryBadgeCount > 0 && (
                      <span className="rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-300 px-2 py-0.5 text-[10px] font-semibold">
                        {recoveryBadgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <Button variant="outline" onClick={handleSignOut} className="w-full">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 h-14 border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--muted)]/50 px-2.5 py-1 font-medium">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                {metrics.remainingDaysToDeadline}d to Mar 30 deadline
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--muted)]/50 px-2.5 py-1 font-medium">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                {metrics.studyStreakDays}d streak
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Study Timer Control */}
            {timer.startedAtIso ? (
              <div className="flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs">
                <span className="font-mono font-semibold text-blue-700 dark:text-blue-300">
                  {formatTimerClock(timer.elapsedSeconds)}
                </span>
                <span className="hidden md:inline max-w-[140px] truncate text-[var(--muted-foreground)]">
                  {timer.taskTitle}
                </span>
                {timer.running ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    className="p-1 rounded hover:bg-blue-500/20 cursor-pointer"
                    title="Pause timer"
                  >
                    <Pause className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    className="p-1 rounded hover:bg-blue-500/20 cursor-pointer"
                    title="Resume timer"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopAndSaveTimer}
                  className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  title="Stop and save study session"
                >
                  <Square className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={discardTimer}
                  className="p-1 rounded text-[var(--muted-foreground)] hover:text-red-500 cursor-pointer"
                  title="Discard session"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => startTimer(null)}
                className="text-xs"
              >
                <Play className="h-3.5 w-3.5 text-blue-500" />
                <span className="hidden sm:inline">Start Study Timer</span>
              </Button>
            )}

            {/* Theme Toggle */}
            {mounted && (
              <Button
                variant="outline"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                title="Toggle light/dark mode"
                aria-label="Toggle light/dark mode"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-7xl p-4 sm:p-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[var(--border)] bg-[var(--card)] grid grid-cols-5 h-14">
        {[
          NAV_ITEMS[0],
          NAV_ITEMS[1],
          NAV_ITEMS[2],
          NAV_ITEMS[3],
          NAV_ITEMS[4],
        ].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
                active ? "text-[var(--foreground)]" : "text-[var(--muted-foreground)]"
              )}
            >
              <item.icon className="h-4 w-4" />
              <span className="truncate max-w-[64px]">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-16 lg:bottom-4 right-4 z-50 space-y-2 max-w-sm w-[calc(100%-2rem)]">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={cn(
                "flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-lg bg-[var(--card)]",
                t.type === "success" && "border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
                t.type === "error" && "border-red-500/40 text-red-700 dark:text-red-300",
                t.type === "info" && "border-blue-500/40 text-blue-700 dark:text-blue-300"
              )}
            >
              <span>{t.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

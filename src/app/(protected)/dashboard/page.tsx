"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Flame,
  Plus,
  RefreshCw,
  Target,
} from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { TaskCard } from "@/components/tasks/task-card";
import { CreateTaskDialog } from "@/components/tasks/task-dialogs";
import {
  CompletedVsPendingPie,
  DailyCompletionChart,
  StudyHoursOverTimeChart,
  SubjectProgressChart,
  WeeklyProductivityChart,
} from "@/components/analytics/charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatMinutes } from "@/lib/utils";
import { formatReadableDate } from "@/lib/domain/timezone";

export default function DashboardPage() {
  const {
    snapshot,
    metrics,
    reschedulePreview,
    runAutoReschedule,
    isMutating,
  } = useWorkspace();
  const [createOpen, setCreateOpen] = React.useState(false);

  const todayTargetPct =
    metrics.todayTargetMinutes > 0
      ? Math.min(
          100,
          Math.round((metrics.todayActualMinutes / metrics.todayTargetMinutes) * 100)
        )
      : 0;

  const weeklyGoalPct =
    snapshot.settings.weekly_goal_tasks > 0
      ? Math.min(
          100,
          Math.round(
            (metrics.weeklyOverview.days.reduce((s, d) => s + d.completedTasks, 0) /
              snapshot.settings.weekly_goal_tasks) *
              100
          )
        )
      : 0;

  const eligibleForReschedule = reschedulePreview.assignments.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            GSoC 2027 Preparation Dashboard
          </h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Today ({snapshot.profile.timezone}):{" "}
            <span className="font-medium text-[var(--foreground)]">
              {formatReadableDate(snapshot.todayDate)}
            </span>{" "}
            • Target: {snapshot.profile.programming_language} ({snapshot.profile.current_level})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {eligibleForReschedule > 0 && (
            <Button
              variant="outline"
              size="sm"
              disabled={isMutating}
              onClick={() => runAutoReschedule()}
              className="border-purple-500/40 text-purple-700 dark:text-purple-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Auto-Reschedule {eligibleForReschedule} Overdue
            </Button>
          )}
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add Custom Task
          </Button>
        </div>
      </div>

      {/* A. Overall Progress */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            A. Overall Progress
          </h2>
          <Badge className="text-xs">
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            {metrics.studyStreakDays} day streak
          </Badge>
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
          <Card className="col-span-2 md:col-span-2 xl:col-span-1">
            <CardHeader className="pb-1">
              <CardDescription>Overall Progress</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {metrics.overallProgressPct}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={metrics.overallProgressPct} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {metrics.completedTasks}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-[var(--muted-foreground)]">
              of {metrics.totalTasks} tasks
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {metrics.pendingTasks}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-[var(--muted-foreground)]">
              {metrics.inProgressTasks} in progress
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1">
              <CardDescription>Overdue</CardDescription>
              <CardTitle className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                {metrics.overdueTasks}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-[var(--muted-foreground)]">
              <Link href="/weekend-recovery" className="underline">
                Recover on weekend
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1">
              <CardDescription>Rescheduled</CardDescription>
              <CardTitle className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {metrics.rescheduledTasks}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-[var(--muted-foreground)]">
              {metrics.analytics.tasksCompletedAfterReschedulingCount} completed after move
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1">
              <CardDescription>Total Study</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {metrics.totalStudyHours}h
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-[var(--muted-foreground)]">
              Avg {metrics.analytics.averageDailyStudyHours}h/active day
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1">
              <CardDescription>Days to Deadline</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {metrics.remainingDaysToDeadline}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-[var(--muted-foreground)]">
              Target: Mar 30, 2027
            </CardContent>
          </Card>
        </div>
      </section>

      {/* B. Today's Progress + C. Weekly Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* B. Today's Progress */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              B. Today&apos;s Progress
            </h2>
            <Link
              href="/planner"
              className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] inline-flex items-center gap-1"
            >
              Full 89-day planner <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-500" />
                    Today&apos;s Study Target vs Actual
                  </CardTitle>
                  <CardDescription>
                    Daily goal: {formatMinutes(metrics.todayTargetMinutes)} • Logged:{" "}
                    {formatMinutes(metrics.todayActualMinutes)}
                  </CardDescription>
                </div>
                <Badge>{todayTargetPct}% of daily target</Badge>
              </div>
              <Progress
                value={todayTargetPct}
                indicatorClassName="bg-blue-500"
                className="mt-2"
              />
            </CardHeader>
            <CardContent className="space-y-3">
              {metrics.todayTasks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center space-y-2">
                  <CalendarDays className="h-6 w-6 mx-auto text-[var(--muted-foreground)]" />
                  <div className="text-sm font-medium">
                    No tasks scheduled for {snapshot.todayDate}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Your GSoC 2027 curriculum runs Jan 1 – Mar 30, 2027. Add a warm-up
                    custom task for today or browse the planner!
                  </p>
                  <div className="flex justify-center gap-2 pt-1">
                    <Button size="sm" onClick={() => setCreateOpen(true)}>
                      <Plus className="h-3.5 w-3.5" /> Add Task for Today
                    </Button>
                    <Link
                      href="/planner"
                      className="inline-flex items-center rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--muted)]"
                    >
                      View Jan–Mar Schedule
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {metrics.todayTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* C. Weekly Overview */}
        <section className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              C. Weekly Overview
            </h2>
            <span className="text-xs text-[var(--muted-foreground)] font-mono">
              {metrics.weeklyOverview.monday} → {metrics.weeklyOverview.sunday}
            </span>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Planned
                  </div>
                  <div className="text-sm font-bold">
                    {formatMinutes(metrics.weeklyOverview.plannedMinutes)}
                  </div>
                </div>
                <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Completed
                  </div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {formatMinutes(metrics.weeklyOverview.completedMinutes)}
                  </div>
                </div>
                <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Unfinished
                  </div>
                  <div className="text-sm font-bold text-orange-600 dark:text-orange-400">
                    {metrics.weeklyOverview.unfinishedTasksCount} tasks
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                {metrics.weeklyOverview.days.map((d) => {
                  const pct =
                    d.plannedMinutes > 0
                      ? Math.min(100, Math.round((d.completedMinutes / d.plannedMinutes) * 100))
                      : 0;
                  const isToday = d.date === snapshot.todayDate;
                  return (
                    <div
                      key={d.date}
                      className={`rounded-lg border px-3 py-2 text-xs space-y-1 ${
                        isToday
                          ? "border-blue-500/50 bg-blue-500/[0.05]"
                          : "border-[var(--border)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {d.shortDay} <span className="text-[var(--muted-foreground)] font-mono">{d.date.slice(5)}</span>
                          {isToday && (
                            <span className="ml-1.5 text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
                              TODAY
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-[var(--muted-foreground)]">
                          {d.completedTasks}/{d.totalTasks} •{" "}
                          {formatMinutes(d.completedMinutes)} /{" "}
                          {formatMinutes(d.plannedMinutes)}
                        </span>
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium">Upcoming Weekend Workload</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Weekly task goal: {weeklyGoalPct}% ({snapshot.settings.weekly_goal_tasks} tasks/wk)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">
                    {formatMinutes(metrics.weeklyOverview.upcomingWeekendMinutes)}
                  </div>
                  <Link
                    href="/weekend-recovery"
                    className="text-[11px] text-purple-600 dark:text-purple-400 underline"
                  >
                    Open Recovery →
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Overdue Alert Banner if tasks need weekend recovery */}
      {(metrics.overdueTasks > 0 || reschedulePreview.postSundayTasks.length > 0) && (
        <div className="rounded-xl border border-orange-500/40 bg-orange-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <div className="font-semibold text-sm">
                {metrics.overdueTasks} overdue task(s) detected
              </div>
              <p className="text-[var(--muted-foreground)]">
                Run the Automatic Weekend Rescheduling Engine to move unfinished weekday tasks
                to Saturday (max 4h) and Sunday (max 4h) without altering your original schedule history.
              </p>
            </div>
          </div>
          <Link
            href="/weekend-recovery"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 px-3.5 py-2 text-xs font-medium"
          >
            Review Weekend Recovery <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* D. Progress Visualization */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            D. Progress Visualization
          </h2>
          <Link
            href="/analytics"
            className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] inline-flex items-center gap-1"
          >
            Detailed Analytics <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Daily Completion Chart</CardTitle>
              <CardDescription>
                Completed, pending, and rescheduled tasks across recent active days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DailyCompletionChart data={metrics.analytics.dailyCompletionSeries} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weekly Productivity Chart</CardTitle>
              <CardDescription>
                Planned vs completed study hours per week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WeeklyProductivityChart
                data={metrics.analytics.weeklyProductivitySeries}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subject-Wise Progress</CardTitle>
              <CardDescription>
                Completion percentage across all 10 GSoC preparation domains
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SubjectProgressChart data={metrics.subjectProgress} />
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Card>
              <CardHeader>
                <CardTitle>Completed vs Pending Tasks</CardTitle>
                <CardDescription>
                  Status distribution across all {metrics.totalTasks} scheduled tasks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CompletedVsPendingPie
                  completed={metrics.completedTasks}
                  inProgress={metrics.inProgressTasks}
                  pending={metrics.pendingTasks}
                  rescheduled={metrics.rescheduledTasks}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Study Hours Over Time
            </CardTitle>
            <CardDescription>
              Daily study output and cumulative preparation hours toward GSoC 2027
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StudyHoursOverTimeChart data={metrics.analytics.studyHoursOverTime} />
          </CardContent>
        </Card>
      </section>

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

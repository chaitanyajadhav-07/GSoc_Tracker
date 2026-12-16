"use client";

import * as React from "react";
import { Award, Download, Flame, RefreshCw, Timer } from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import {
  CompletedVsPendingPie,
  DailyCompletionChart,
  StudyHoursOverTimeChart,
  SubjectProgressChart,
  WeeklyProductivityChart,
} from "@/components/analytics/charts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatMinutes } from "@/lib/utils";

export default function AnalyticsPage() {
  const { metrics, snapshot } = useWorkspace();
  const { analytics } = metrics;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics &amp; Reports</h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Calculated accurately from unique task IDs, completion history, and study timer logs
          </p>
        </div>
        <a
          href="/api/export/csv"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--muted)] transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          Export Progress CSV
        </a>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Total Tasks Completed</CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {metrics.completedTasks} / {metrics.totalTasks}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)]">
            Overall completion: <strong>{analytics.overallCompletionPct}%</strong>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Weekly Completion</CardDescription>
            <CardTitle className="text-2xl font-bold">
              {analytics.weeklyCompletionPct}%
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)]">
            {formatMinutes(metrics.weeklyOverview.completedMinutes)} of{" "}
            {formatMinutes(metrics.weeklyOverview.plannedMinutes)} this week
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Study Output</CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <Timer className="h-5 w-5 text-blue-500" />
              {metrics.totalStudyHours}h
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)]">
            Avg <strong>{analytics.averageDailyStudyHours}h</strong> / active day •{" "}
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3 w-3 text-orange-500" />
              {metrics.studyStreakDays}d streak
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Weekend Recovery Rate</CardDescription>
            <CardTitle className="text-2xl font-bold flex items-center gap-2 text-purple-600 dark:text-purple-400">
              <RefreshCw className="h-5 w-5" />
              {analytics.tasksCompletedAfterReschedulingCount} /{" "}
              {analytics.tasksRescheduledCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)]">
            Completed after rescheduling ({snapshot.reschedulingHistory.length} move events)
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Subject-Wise Completion</CardTitle>
            <CardDescription>
              Progress across all 10 GSoC 2027 preparation topics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SubjectProgressChart data={metrics.subjectProgress} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Completed vs Pending Tasks</CardTitle>
            <CardDescription>Current breakdown of all scheduled tasks</CardDescription>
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

        <Card>
          <CardHeader>
            <CardTitle>Weekly Productivity</CardTitle>
            <CardDescription>Planned vs completed hours by week</CardDescription>
          </CardHeader>
          <CardContent>
            <WeeklyProductivityChart data={analytics.weeklyProductivitySeries} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Completion Breakdown</CardTitle>
            <CardDescription>Recent 21 active schedule days</CardDescription>
          </CardHeader>
          <CardContent>
            <DailyCompletionChart data={analytics.dailyCompletionSeries} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Study Hours Over Time</CardTitle>
          <CardDescription>
            Cumulative study hours and daily study output
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StudyHoursOverTimeChart data={analytics.studyHoursOverTime} />
        </CardContent>
      </Card>

      {/* Detailed Subject Breakdown + Most Productive Days */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Subject-Wise Details</CardTitle>
            <CardDescription>Tasks and hours completed per topic</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.subjectProgress.map((subj) => (
              <div key={subj.topic} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{subj.topic}</span>
                  <span className="text-[var(--muted-foreground)]">
                    {subj.completedTasks}/{subj.totalTasks} tasks (
                    {subj.completionPct}%) • {formatMinutes(subj.completedMinutes)} /{" "}
                    {formatMinutes(subj.plannedMinutes)}
                  </span>
                </div>
                <Progress value={subj.completionPct} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" />
              Most Productive Days
            </CardTitle>
            <CardDescription>Top days ranked by completed study time</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.mostProductiveDays.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                Complete tasks or log study timer sessions to see your top days.
              </p>
            ) : (
              <div className="space-y-2">
                {analytics.mostProductiveDays.map((day, idx) => (
                  <div
                    key={day.date}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-5 w-5 rounded-full bg-[var(--muted)] flex items-center justify-center text-[11px] font-semibold">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-mono font-medium">{day.date}</div>
                        <div className="text-[11px] text-[var(--muted-foreground)]">
                          {day.dayName}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatMinutes(day.minutes)}
                      </div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">
                        {day.completedTasks} task(s)
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  History,
  RefreshCw,
} from "lucide-react";
import {
  TaskRecord,
  useWorkspace,
} from "@/components/providers/workspace-provider";
import { isTaskOverdue, planWeekendRescheduling } from "@/lib/domain/rescheduler";
import { formatReadableDate } from "@/lib/domain/timezone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { formatMinutes, PRIORITY_META, STATUS_META } from "@/lib/utils";

export default function WeekendRecoveryPage() {
  const {
    snapshot,
    reschedulePreview,
    runAutoReschedule,
    updateTaskFields,
    isMutating,
    busyTaskId,
  } = useWorkspace();

  const [manualDates, setManualDates] = React.useState<Record<string, string>>({});

  const unfinishedTasks = React.useMemo(
    () =>
      snapshot.tasks
        .filter(
          (t) =>
            t.status !== "completed" &&
            (isTaskOverdue(t, snapshot.todayDate) || t.is_rescheduled)
        )
        .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date)),
    [snapshot.tasks, snapshot.todayDate]
  );

  const nextWeekPreview = React.useMemo(
    () =>
      planWeekendRescheduling({
        tasks: snapshot.tasks,
        history: snapshot.reschedulingHistory,
        referenceDate: snapshot.todayDate,
        saturdayCapacityMinutes: snapshot.settings.saturday_capacity_minutes,
        sundayCapacityMinutes: snapshot.settings.sunday_capacity_minutes,
        allowNextWeekAfterSunday: true,
      }),
    [snapshot]
  );

  const totalPendingMinutes = unfinishedTasks.reduce(
    (sum, t) => sum + t.estimated_minutes,
    0
  );

  const cap = reschedulePreview.capacityBefore;
  const satPct = Math.min(
    100,
    Math.round((cap.saturdayTotalMinutes / cap.saturdayCapacityMinutes) * 100)
  );
  const sunPct = Math.min(
    100,
    Math.round((cap.sundayTotalMinutes / cap.sundayCapacityMinutes) * 100)
  );

  async function handleManualAssign(task: TaskRecord) {
    const chosenDate = manualDates[task.id];
    if (!chosenDate) return;
    await updateTaskFields(task.id, {
      scheduled_date: chosenDate,
      reschedule_reason: "Manually scheduled from Weekend Recovery",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Weekend Recovery</h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Automatic Saturday-first (max 4h) &amp; Sunday (max 4h) rescheduling •
            Original schedule &amp; completion history preserved
          </p>
        </div>

        <Button
          disabled={isMutating || reschedulePreview.assignments.length === 0}
          onClick={() => runAutoReschedule()}
        >
          <RefreshCw className={`h-4 w-4 ${isMutating ? "animate-spin" : ""}`} />
          Run Auto Rescheduling
          {reschedulePreview.assignments.length > 0 &&
            ` (${reschedulePreview.assignments.length})`}
        </Button>
      </div>

      {/* Weekend Capacity Meters */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Saturday Workload</CardDescription>
            <CardTitle className="flex items-center justify-between">
              <span>{formatReadableDate(cap.saturdayDate)}</span>
              <span className="font-mono text-sm">
                {formatMinutes(cap.saturdayTotalMinutes)} /{" "}
                {formatMinutes(cap.saturdayCapacityMinutes)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={satPct} indicatorClassName="bg-purple-500" />
            <div className="flex justify-between text-[11px] text-[var(--muted-foreground)]">
              <span>Planned: {formatMinutes(cap.saturdayExistingMinutes)}</span>
              <span>Rescheduled: {formatMinutes(cap.saturdayRescheduledMinutes)}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Free: {formatMinutes(cap.saturdayRemainingMinutes)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Sunday Workload</CardDescription>
            <CardTitle className="flex items-center justify-between">
              <span>{formatReadableDate(cap.sundayDate)}</span>
              <span className="font-mono text-sm">
                {formatMinutes(cap.sundayTotalMinutes)} /{" "}
                {formatMinutes(cap.sundayCapacityMinutes)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={sunPct} indicatorClassName="bg-blue-500" />
            <div className="flex justify-between text-[11px] text-[var(--muted-foreground)]">
              <span>Planned: {formatMinutes(cap.sundayExistingMinutes)}</span>
              <span>Rescheduled: {formatMinutes(cap.sundayRescheduledMinutes)}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Free: {formatMinutes(cap.sundayRemainingMinutes)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Recovery Summary</CardDescription>
            <CardTitle className="text-xl font-bold">
              {formatMinutes(cap.totalAvailableMinutes)} Available
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--muted-foreground)] space-y-1">
            <div>
              Total unfinished/rescheduled load:{" "}
              <strong className="text-[var(--foreground)]">
                {formatMinutes(totalPendingMinutes)}
              </strong>
            </div>
            <div>
              Eligible to auto-place now:{" "}
              <strong className="text-[var(--foreground)]">
                {reschedulePreview.assignments.length} tasks (
                {formatMinutes(reschedulePreview.scheduledMinutes)})
              </strong>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Proposed Auto-Reschedule Preview */}
      {reschedulePreview.assignments.length > 0 && (
        <Card className="border-purple-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck2 className="h-4 w-4 text-purple-500" />
              Auto-Rescheduling Preview ({reschedulePreview.assignments.length} tasks)
            </CardTitle>
            <CardDescription>
              Clicking &ldquo;Run Auto Rescheduling&rdquo; will apply these assignments
              while keeping original dates intact.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {reschedulePreview.assignments.map((a) => (
              <div
                key={a.taskId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 px-3 py-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-medium">{a.title}</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">
                    Duration: {formatMinutes(a.estimatedMinutes)} • Priority:{" "}
                    {a.priority}
                  </div>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-orange-600 dark:text-orange-400">
                    {a.fromDate}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span className="text-purple-600 dark:text-purple-300 font-semibold">
                    {a.toDate} ({formatReadableDate(a.toDate).slice(0, 3)})
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Overflow Alert (>8h combined weekend load) */}
      {reschedulePreview.overflowTasks.length > 0 && (
        <Card className="border-rose-500/40 bg-rose-500/[0.04]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4" />
              Weekend Capacity Overflow ({formatMinutes(reschedulePreview.overflowMinutes)})
            </CardTitle>
            <CardDescription>
              These tasks exceed your 8-hour Saturday+Sunday capacity. Select another date
              manually to distribute the workload safely.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {reschedulePreview.overflowTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-xs"
              >
                <div>
                  <div className="font-semibold">{task.title}</div>
                  <div className="text-[var(--muted-foreground)]">
                    Orig: {task.original_scheduled_date} •{" "}
                    {formatMinutes(task.estimated_minutes)} • {task.priority}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={manualDates[task.id] ?? ""}
                    onChange={(e) =>
                      setManualDates((prev) => ({ ...prev, [task.id]: e.target.value }))
                    }
                    className="h-8 w-40 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!manualDates[task.id] || busyTaskId === task.id}
                    onClick={() => handleManualAssign(task)}
                  >
                    Assign Date
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Post-Sunday Unfinished Tasks Decision */}
      {reschedulePreview.postSundayTasks.length > 0 && (
        <Card className="border-amber-500/40 bg-amber-500/[0.04]">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Unfinished After Sunday ({reschedulePreview.postSundayTasks.length})
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={isMutating || nextWeekPreview.assignments.length === 0}
                onClick={() =>
                  runAutoReschedule({
                    taskIds: reschedulePreview.postSundayTasks.map((t) => t.id),
                    reason: "Post-Sunday carryover moved to following weekend",
                    allowNextWeekAfterSunday: true,
                  })
                }
              >
                Move All to Next Weekend
              </Button>
            </CardTitle>
            <CardDescription>
              These tasks remained unfinished after Sunday. Move them to next weekend or
              pick a specific weekday manually.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {reschedulePreview.postSundayTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-xs"
              >
                <div>
                  <div className="font-semibold">{task.title}</div>
                  <div className="text-[var(--muted-foreground)]">
                    Scheduled: {task.scheduled_date} • Original:{" "}
                    {task.original_scheduled_date} • {formatMinutes(task.estimated_minutes)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={manualDates[task.id] ?? ""}
                    onChange={(e) =>
                      setManualDates((prev) => ({ ...prev, [task.id]: e.target.value }))
                    }
                    className="h-8 w-40 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!manualDates[task.id] || busyTaskId === task.id}
                    onClick={() => handleManualAssign(task)}
                  >
                    Move Manually
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* All Unfinished & Rescheduled Tasks Table with Manual Adjustment */}
      <Card>
        <CardHeader>
          <CardTitle>Unfinished &amp; Rescheduled Tasks ({unfinishedTasks.length})</CardTitle>
          <CardDescription>
            Inspect original vs rescheduled dates and adjust any task date manually.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {unfinishedTasks.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--muted-foreground)]">
              Zero overdue or pending rescheduled tasks—you are right on track!
            </div>
          ) : (
            <div className="space-y-2.5">
              {unfinishedTasks.map((task) => {
                const statusMeta = STATUS_META[task.status];
                const priorityMeta = PRIORITY_META[task.priority];
                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{task.title}</span>
                        <Badge className={statusMeta.badgeClass}>{statusMeta.label}</Badge>
                        <Badge className={priorityMeta.badgeClass}>
                          {priorityMeta.label}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-[var(--muted-foreground)] flex flex-wrap gap-2">
                        <span>
                          Current:{" "}
                          <strong className="font-mono text-[var(--foreground)]">
                            {task.scheduled_date}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Original:{" "}
                          <strong className="font-mono">
                            {task.original_scheduled_date}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>{formatMinutes(task.estimated_minutes)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Input
                        type="date"
                        value={manualDates[task.id] ?? task.scheduled_date}
                        onChange={(e) =>
                          setManualDates((prev) => ({
                            ...prev,
                            [task.id]: e.target.value,
                          }))
                        }
                        className="h-8 w-36 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={
                          busyTaskId === task.id ||
                          !manualDates[task.id] ||
                          manualDates[task.id] === task.scheduled_date
                        }
                        onClick={() => handleManualAssign(task)}
                      >
                        Move
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rescheduling Audit History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-purple-500" />
            Rescheduling History ({snapshot.reschedulingHistory.length})
          </CardTitle>
          <CardDescription>
            Immutable transition log preventing duplicate rescheduling records.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {snapshot.reschedulingHistory.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">
              No tasks have been rescheduled yet.
            </p>
          ) : (
            <div className="space-y-2">
              {snapshot.reschedulingHistory.slice(0, 25).map((entry) => {
                const task = snapshot.tasks.find((t) => t.id === entry.task_id);
                return (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium">
                        {task?.title ?? entry.task_id}
                      </span>{" "}
                      <span className="text-[var(--muted-foreground)]">
                        — {entry.reason}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span>{entry.from_date}</span>
                      <ArrowRight className="h-3 w-3" />
                      <span className="text-purple-600 dark:text-purple-300">
                        {entry.to_date}
                      </span>
                      <Badge>{entry.rescheduled_by}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

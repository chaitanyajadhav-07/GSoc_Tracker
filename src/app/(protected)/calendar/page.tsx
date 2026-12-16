"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { TaskRecord, useWorkspace } from "@/components/providers/workspace-provider";
import { TaskCard } from "@/components/tasks/task-card";
import { CreateTaskDialog } from "@/components/tasks/task-dialogs";
import {
  formatReadableDate,
  getMonthGridDates,
  parseDateParts,
} from "@/lib/domain/timezone";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn, formatMinutes } from "@/lib/utils";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS_HEADER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarPage() {
  const { snapshot } = useWorkspace();

  const initialMonthState = React.useMemo(() => {
    const parts = parseDateParts(snapshot.todayDate);
    if (parts.year === 2027 && parts.month >= 1 && parts.month <= 3) {
      return { year: 2027, month: parts.month };
    }
    return { year: 2027, month: 1 };
  }, [snapshot.todayDate]);

  const [viewYear, setViewYear] = React.useState(initialMonthState.year);
  const [viewMonth, setViewMonth] = React.useState(initialMonthState.month);
  const [selectedDate, setSelectedDate] = React.useState<string>("2027-01-01");
  const [createOpen, setCreateOpen] = React.useState(false);

  const { gridDates } = React.useMemo(
    () => getMonthGridDates(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const tasksByDate = React.useMemo(() => {
    const map = new Map<string, TaskRecord[]>();
    for (const task of snapshot.tasks) {
      const list = map.get(task.scheduled_date) ?? [];
      list.push(task);
      map.set(task.scheduled_date, list);
    }
    return map;
  }, [snapshot.tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDate) ?? [];

  function shiftMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setViewYear(y);
    setViewMonth(m);
  }

  const currentMonthPrefix = `${String(viewYear).padStart(4, "0")}-${String(
    viewMonth
  ).padStart(2, "0")}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar View</h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Click any date to inspect, edit, move, or add tasks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "Jan 2027", y: 2027, m: 1 },
            { label: "Feb 2027", y: 2027, m: 2 },
            { label: "Mar 2027", y: 2027, m: 3 },
          ].map((preset) => (
            <Button
              key={preset.label}
              size="sm"
              variant={
                viewYear === preset.y && viewMonth === preset.m
                  ? "default"
                  : "outline"
              }
              onClick={() => {
                setViewYear(preset.y);
                setViewMonth(preset.m);
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Pending
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> In Progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Rescheduled
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Monthly Grid */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="text-base">
              {MONTH_NAMES[viewMonth - 1]} {viewYear}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[var(--muted-foreground)] pb-2">
              {WEEKDAYS_HEADER.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {gridDates.map((dateStr) => {
                const inCurrentMonth = dateStr.startsWith(currentMonthPrefix);
                const dayTasks = tasksByDate.get(dateStr) ?? [];
                const completed = dayTasks.filter((t) => t.status === "completed").length;
                const inProgress = dayTasks.filter(
                  (t) => t.status === "in_progress"
                ).length;
                const rescheduled = dayTasks.filter(
                  (t) => t.status === "rescheduled" || t.is_rescheduled
                ).length;
                const pending = dayTasks.filter(
                  (t) => t.status === "not_started"
                ).length;
                const isSelected = selectedDate === dateStr;
                const isToday = snapshot.todayDate === dateStr;
                const dayNum = Number(dateStr.slice(8, 10));

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={cn(
                      "min-h-[76px] sm:min-h-[88px] rounded-lg border p-1.5 text-left flex flex-col justify-between transition-colors cursor-pointer",
                      inCurrentMonth
                        ? "bg-[var(--card)] border-[var(--border)] hover:border-zinc-400 dark:hover:border-zinc-600"
                        : "bg-[var(--muted)]/30 border-transparent opacity-50",
                      isSelected &&
                        "ring-2 ring-zinc-900 dark:ring-zinc-100 border-transparent",
                      isToday && "border-blue-500"
                    )}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={cn(
                          "text-xs font-medium",
                          isToday &&
                            "rounded bg-blue-500 text-white px-1 text-[10px]"
                        )}
                      >
                        {dayNum}
                      </span>
                      {dayTasks.length > 0 && (
                        <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                          {dayTasks.length}
                        </span>
                      )}
                    </div>

                    {dayTasks.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {completed > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                            {completed}
                          </span>
                        )}
                        {pending > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-orange-500/15 px-1 text-[9px] font-semibold text-orange-700 dark:text-orange-300">
                            {pending}
                          </span>
                        )}
                        {inProgress > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-blue-500/15 px-1 text-[9px] font-semibold text-blue-700 dark:text-blue-300">
                            {inProgress}
                          </span>
                        )}
                        {rescheduled > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-purple-500/15 px-1 text-[9px] font-semibold text-purple-700 dark:text-purple-300">
                            {rescheduled}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Date Detail Drawer */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{formatReadableDate(selectedDate)}</CardTitle>
              <CardDescription>
                {selectedDayTasks.length} task(s) •{" "}
                {formatMinutes(
                  selectedDayTasks.reduce((s, t) => s + t.estimated_minutes, 0)
                )}{" "}
                total
              </CardDescription>
            </div>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedDayTasks.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border)] p-8 text-center text-xs text-[var(--muted-foreground)]">
                No tasks scheduled on {selectedDate}. Click &ldquo;Add Task&rdquo; to
                schedule custom work here.
              </div>
            ) : (
              selectedDayTasks.map((task) => (
                <TaskCard key={task.id} task={task} compact />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <CreateTaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultDate={selectedDate}
      />
    </div>
  );
}

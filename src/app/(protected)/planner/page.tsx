"use client";

import * as React from "react";
import { Filter, Plus, Search } from "lucide-react";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { TaskCard } from "@/components/tasks/task-card";
import { CreateTaskDialog } from "@/components/tasks/task-dialogs";
import { isTaskOverdue } from "@/lib/domain/rescheduler";
import { formatReadableDate } from "@/lib/domain/timezone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { formatMinutes, TOPIC_OPTIONS } from "@/lib/utils";

export default function PlannerPage() {
  const { snapshot, metrics } = useWorkspace();
  const [selectedPhase, setSelectedPhase] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [topicFilter, setTopicFilter] = React.useState<string>("all");
  const [priorityFilter, setPriorityFilter] = React.useState<string>("all");
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);

  const phaseById = React.useMemo(
    () => new Map(snapshot.phases.map((p) => [p.id, p])),
    [snapshot.phases]
  );

  const filteredTasks = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.tasks.filter((task) => {
      if (selectedPhase !== "all") {
        const phase = task.phase_id ? phaseById.get(task.phase_id) : null;
        const pNum = phase?.phase_number;
        if (String(pNum) !== selectedPhase) return false;
      }
      if (statusFilter === "overdue") {
        if (!isTaskOverdue(task, snapshot.todayDate)) return false;
      } else if (statusFilter !== "all" && task.status !== statusFilter) {
        return false;
      }
      if (topicFilter !== "all" && task.topic !== topicFilter) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${task.title} ${task.description} ${task.topic} ${task.category} ${task.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    phaseById,
    priorityFilter,
    search,
    selectedPhase,
    snapshot.tasks,
    snapshot.todayDate,
    statusFilter,
    topicFilter,
  ]);

  // Group tasks by scheduled_date
  const groupedByDate = React.useMemo(() => {
    const map = new Map<string, typeof filteredTasks>();
    for (const task of filteredTasks) {
      const list = map.get(task.scheduled_date) ?? [];
      list.push(task);
      map.set(task.scheduled_date, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredTasks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Day-Wise Preparation Planner
          </h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            Complete 89-day C++ & Open Source roadmap (Jan 1 – Mar 30, 2027) •{" "}
            {filteredTasks.length} matching tasks
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add Custom Task
        </Button>
      </div>

      {/* Phase Overview Pills */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.phaseProgress.map((p) => {
          const active = selectedPhase === String(p.phaseNumber);
          return (
            <button
              key={p.phaseNumber}
              type="button"
              onClick={() =>
                setSelectedPhase(active ? "all" : String(p.phaseNumber))
              }
              className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                active
                  ? "border-zinc-900 dark:border-zinc-100 bg-[var(--card)] ring-1 ring-zinc-900 dark:ring-zinc-100"
                  : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]/50"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted-foreground)]">
                <span>
                  {p.startDate.slice(5)} → {p.endDate.slice(5)}
                </span>
                <span className="font-semibold text-[var(--foreground)]">
                  {p.completionPct}%
                </span>
              </div>
              <div className="text-xs font-semibold mt-1 truncate">{p.name}</div>
              <Progress value={p.completionPct} className="mt-2 h-1.5" />
              <div className="text-[10px] text-[var(--muted-foreground)] mt-1">
                {p.completedTasks}/{p.totalTasks} tasks
              </div>
            </button>
          );
        })}
      </div>

      {selectedPhase === "2" && (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-xs text-blue-800 dark:text-blue-200">
          <strong>Note:</strong> Phase 2 organizations (KDE, Blender, FreeCAD, LLVM, CGAL,
          GNU Radio) are <strong>exploration targets</strong> to build familiarity before
          official GSoC 2027 accepted organizations are announced on February 18.
        </div>
      )}

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-[var(--muted-foreground)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks, topics, descriptions, notes..."
              className="pl-9"
            />
          </div>

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="not_started">Pending (Not Started)</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="overdue">Overdue Only</option>
          </Select>

          <Select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            aria-label="Filter by topic"
          >
            <option value="all">All 10 Topics</option>
            {TOPIC_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>

          <Select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </CardContent>
      </Card>

      {/* Day-by-Day Task List */}
      {groupedByDate.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center space-y-2">
            <Filter className="h-6 w-6 mx-auto text-[var(--muted-foreground)]" />
            <div className="text-sm font-medium">No tasks match your filters</div>
            <p className="text-xs text-[var(--muted-foreground)]">
              Try clearing your search query or switching phase/status filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedPhase("all");
                setStatusFilter("all");
                setTopicFilter("all");
                setPriorityFilter("all");
                setSearch("");
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(([dateStr, dayTasks]) => {
            const totalMins = dayTasks.reduce((s, t) => s + t.estimated_minutes, 0);
            const completedCount = dayTasks.filter(
              (t) => t.status === "completed"
            ).length;
            const isToday = dateStr === snapshot.todayDate;

            return (
              <section key={dateStr} className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold">
                      {formatReadableDate(dateStr)}
                    </h2>
                    <span className="text-xs font-mono text-[var(--muted-foreground)]">
                      {dateStr}
                    </span>
                    {isToday && (
                      <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30">
                        Today
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {completedCount}/{dayTasks.length} completed •{" "}
                    <span className="font-medium text-[var(--foreground)]">
                      {formatMinutes(totalMins)}
                    </span>{" "}
                    planned
                  </div>
                </div>
                <div className="space-y-2">
                  {dayTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

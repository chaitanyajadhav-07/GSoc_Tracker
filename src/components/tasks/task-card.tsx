"use client";

import * as React from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Play,
  RefreshCw,
  StickyNote,
  Trash2,
} from "lucide-react";
import {
  TaskRecord,
  TaskStatus,
  useWorkspace,
} from "@/components/providers/workspace-provider";
import { isTaskOverdue } from "@/lib/domain/rescheduler";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { cn, formatMinutes, PRIORITY_META, STATUS_META } from "@/lib/utils";
import { EditTaskDialog } from "./task-dialogs";

const NOT_COMPLETED_REASONS = [
  "Ran out of time today",
  "College / exam / work priority",
  "Task took longer than estimated",
  "Needed deeper debugging / prerequisite review",
  "Rescheduling to focus on weekend recovery",
];

export function TaskCard({
  task,
  compact = false,
}: {
  task: TaskRecord;
  compact?: boolean;
}) {
  const {
    snapshot,
    busyTaskId,
    updateTaskStatus,
    deleteCustomTask,
    runAutoReschedule,
    startTimer,
    timer,
  } = useWorkspace();

  const [editOpen, setEditOpen] = React.useState(false);
  const [notCompletedOpen, setNotCompletedOpen] = React.useState(false);
  const [selectedReason, setSelectedReason] = React.useState(
    NOT_COMPLETED_REASONS[0]
  );
  const [customReason, setCustomReason] = React.useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);

  const overdue = isTaskOverdue(task, snapshot.todayDate);
  const statusMeta = STATUS_META[task.status];
  const priorityMeta = PRIORITY_META[task.priority];
  const isBusy = busyTaskId === task.id;
  const isTimerActiveHere = timer.startedAtIso && timer.taskId === task.id;

  async function handleQuickToggle() {
    if (task.status === "completed") {
      await updateTaskStatus(task.id, task.is_rescheduled ? "rescheduled" : "not_started");
    } else {
      await updateTaskStatus(task.id, "completed");
    }
  }

  async function handleConfirmNotCompleted(e: React.FormEvent) {
    e.preventDefault();
    const reason = customReason.trim() || selectedReason;
    await runAutoReschedule({
      taskIds: [task.id],
      reason,
    });
    setNotCompletedOpen(false);
  }

  return (
    <>
      <div
        className={cn(
          "group rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-zinc-400/60 dark:hover:border-zinc-600",
          task.status === "completed" && "opacity-80",
          overdue && "border-orange-500/40 bg-orange-500/[0.03]"
        )}
      >
        <div className="flex items-start gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={handleQuickToggle}
            className="mt-0.5 shrink-0 text-[var(--muted-foreground)] hover:text-emerald-600 transition-colors cursor-pointer"
            title={
              task.status === "completed" ? "Reopen task" : "Mark task completed"
            }
          >
            {task.status === "completed" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : task.status === "in_progress" ? (
              <Clock className="h-5 w-5 text-blue-500" />
            ) : task.status === "rescheduled" ? (
              <RefreshCw className="h-5 w-5 text-purple-500" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      task.status === "completed" &&
                        "line-through text-[var(--muted-foreground)]"
                    )}
                  >
                    {task.title}
                  </span>
                  {task.is_custom && (
                    <Badge className="text-[10px]">Custom</Badge>
                  )}
                  {overdue && (
                    <Badge className="border-orange-500/40 bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px]">
                      <AlertTriangle className="h-3 w-3" />
                      Overdue
                    </Badge>
                  )}
                </div>
                {!compact && task.description && (
                  <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                    {task.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <Badge className={statusMeta.badgeClass}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
                  {statusMeta.label}
                </Badge>
                <Badge className={priorityMeta.badgeClass}>{priorityMeta.label}</Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted-foreground)]">
                <span className="font-mono text-[var(--foreground)]">
                  {task.scheduled_date} ({task.day_of_week.slice(0, 3)})
                </span>
                <span>•</span>
                <span>{task.topic}</span>
                <span>•</span>
                <span>Est. {formatMinutes(task.estimated_minutes)}</span>
                {task.actual_minutes > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Logged {formatMinutes(task.actual_minutes)}
                    </span>
                  </>
                )}
                {task.is_rescheduled &&
                  task.original_scheduled_date !== task.scheduled_date && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-purple-600 dark:text-purple-300">
                        <CalendarClock className="h-3 w-3" />
                        Orig: {task.original_scheduled_date}
                      </span>
                    </>
                  )}
                {task.notes && (
                  <span
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-300"
                    title="Has notes"
                  >
                    <StickyNote className="h-3 w-3" />
                    Notes
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Select
                  aria-label="Task status"
                  value={task.status}
                  disabled={isBusy}
                  onChange={(e) =>
                    updateTaskStatus(task.id, e.target.value as TaskStatus)
                  }
                  className="h-7 text-xs w-[124px] py-0 px-2"
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="rescheduled">Rescheduled</option>
                </Select>

                {task.status !== "completed" && !task.is_rescheduled && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    disabled={isBusy}
                    onClick={() => setNotCompletedOpen(true)}
                    title="Mark Not Completed and reschedule to weekend"
                  >
                    <RefreshCw className="h-3 w-3 text-purple-500" />
                    <span className="hidden sm:inline">Not Completed</span>
                  </Button>
                )}

                {task.status !== "completed" && !isTimerActiveHere && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => startTimer(task)}
                    title="Start study timer for this task"
                  >
                    <Play className="h-3 w-3 text-blue-500" />
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setEditOpen(true)}
                  title="Edit task or add notes"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>

                {task.is_custom && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs text-red-500 hover:text-red-600"
                    onClick={() => setConfirmDeleteOpen(true)}
                    title="Delete custom task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Not Completed -> Weekend Reschedule Confirmation Dialog */}
      <Dialog open={notCompletedOpen} onOpenChange={setNotCompletedOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Unfinished Task to Weekend?</DialogTitle>
            <DialogDescription>
              &ldquo;{task.title}&rdquo; ({formatMinutes(task.estimated_minutes)}) will keep
              its original date ({task.original_scheduled_date}) and be placed into your
              upcoming Saturday/Sunday capacity.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmNotCompleted} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Reason (optional)</label>
              <Select
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
              >
                {NOT_COMPLETED_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Custom note (optional)</label>
              <input
                type="text"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Or enter a custom reason..."
                className="flex h-9 w-full rounded-lg border border-[var(--input)] bg-[var(--card)] px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNotCompletedOpen(false)}
              >
                Keep on {task.scheduled_date}
              </Button>
              <Button type="submit">Reschedule to Upcoming Weekend</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Custom Task Confirmation */}
      <Dialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Custom Task</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete &ldquo;{task.title}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setConfirmDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await deleteCustomTask(task.id);
                setConfirmDeleteOpen(false);
              }}
            >
              Delete Task
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <EditTaskDialog
        task={task}
        open={editOpen}
        onOpenChange={setEditOpen}
        history={snapshot.reschedulingHistory}
      />
    </>
  );
}

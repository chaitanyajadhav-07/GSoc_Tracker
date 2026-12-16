"use client";

import * as React from "react";
import { History } from "lucide-react";
import {
  TaskPriority,
  TaskRecord,
  TaskReschedulingHistory,
  useWorkspace,
} from "@/components/providers/workspace-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { TOPIC_OPTIONS } from "@/lib/utils";

export function CreateTaskDialog({
  open,
  onOpenChange,
  defaultDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
}) {
  const { createCustomTask, snapshot, isMutating } = useWorkspace();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [topic, setTopic] = React.useState<string>(TOPIC_OPTIONS[0]);
  const [category, setCategory] = React.useState("Custom Study");
  const [scheduledDate, setScheduledDate] = React.useState(
    defaultDate ?? snapshot.todayDate
  );
  const [duration, setDuration] = React.useState(45);
  const [priority, setPriority] = React.useState<TaskPriority>("medium");
  const [notes, setNotes] = React.useState("");

  React.useEffect(() => {
    if (defaultDate) setScheduledDate(defaultDate);
  }, [defaultDate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await createCustomTask({
      title,
      description,
      topic,
      category,
      scheduled_date: scheduledDate,
      estimated_minutes: Number(duration),
      priority,
      notes,
    });
    if (ok) {
      setTitle("");
      setDescription("");
      setNotes("");
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Custom Preparation Task</DialogTitle>
          <DialogDescription>
            Schedule an extra coding exercise, PR review, or proposal milestone on any date.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-medium">Task Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Fix LLVM SmallVector unit test warning"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed steps, repo links, or goals..."
              rows={3}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Topic</label>
              <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPIC_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Category</label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Scheduled Date</label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Duration (min)</label>
              <Input
                type="number"
                min={5}
                max={480}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Priority</label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Notes (optional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Markdown notes, PR numbers, commands..."
              rows={2}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isMutating}>
              {isMutating ? "Saving..." : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditTaskDialog({
  task,
  open,
  onOpenChange,
  history,
}: {
  task: TaskRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  history: TaskReschedulingHistory[];
}) {
  const { updateTaskFields, busyTaskId } = useWorkspace();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [scheduledDate, setScheduledDate] = React.useState("");
  const [duration, setDuration] = React.useState(60);
  const [priority, setPriority] = React.useState<TaskPriority>("medium");
  const [notes, setNotes] = React.useState("");
  const [moveReason, setMoveReason] = React.useState("");

  React.useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setScheduledDate(task.scheduled_date);
      setDuration(task.estimated_minutes);
      setPriority(task.priority);
      setNotes(task.notes);
      setMoveReason("");
    }
  }, [task]);

  if (!task) return null;

  const taskHistory = history.filter((h) => h.task_id === task.id);
  const dateChanged = scheduledDate !== task.scheduled_date;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;
    await updateTaskFields(task.id, {
      title,
      description,
      scheduled_date: scheduledDate,
      estimated_minutes: Number(duration),
      priority,
      notes,
      reschedule_reason: dateChanged
        ? moveReason || "Manually moved from task editor"
        : undefined,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Task & Notes</DialogTitle>
          <DialogDescription>
            Original schedule: {task.original_scheduled_date} • Topic: {task.topic}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-medium">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Scheduled Date</label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Duration (min)</label>
              <Input
                type="number"
                min={5}
                max={480}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Priority</label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>
            </div>
          </div>

          {dateChanged && (
            <div className="space-y-1">
              <label className="text-xs font-medium">
                Reschedule Reason (optional)
              </label>
              <Input
                value={moveReason}
                onChange={(e) => setMoveReason(e.target.value)}
                placeholder="e.g., Moving to weekend due to exam prep"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium">Study Notes</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write key takeaways, commands, bug URLs, or mentor feedback..."
              rows={4}
            />
          </div>

          {taskHistory.length > 0 && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <History className="h-3.5 w-3.5 text-purple-500" />
                Rescheduling History ({taskHistory.length})
              </div>
              <ul className="space-y-1 text-[11px] text-[var(--muted-foreground)]">
                {taskHistory.map((h) => (
                  <li key={h.id}>
                    <span className="font-mono text-[var(--foreground)]">
                      {h.from_date} → {h.to_date}
                    </span>{" "}
                    ({h.rescheduled_by}) — {h.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busyTaskId === task.id}>
              {busyTaskId === task.id ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { computeDashboardMetrics, DashboardMetrics } from "@/lib/domain/analytics";
import { AutoReschedulePlan, planWeekendRescheduling } from "@/lib/domain/rescheduler";
import {
  PreparationPhase,
  StudySession,
  TaskCompletionHistory,
  TaskPriority,
  TaskRecord,
  TaskReschedulingHistory,
  TaskStatus,
  UserProfile,
  UserSettings,
  WorkspaceSnapshot,
} from "@/lib/types/database";

interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}

interface ActiveTimer {
  taskId: string | null;
  taskTitle: string;
  startedAtIso: string;
  elapsedSeconds: number;
  running: boolean;
}

interface WorkspaceContextValue {
  snapshot: WorkspaceSnapshot;
  metrics: DashboardMetrics;
  reschedulePreview: AutoReschedulePlan;
  busyTaskId: string | null;
  isMutating: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (type: ToastMessage["type"], text: string) => void;
  timer: ActiveTimer;
  startTimer: (task?: TaskRecord | null) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopAndSaveTimer: () => Promise<void>;
  discardTimer: () => void;
  updateTaskStatus: (
    taskId: string,
    status: TaskStatus,
    extra?: { rescheduleReason?: string }
  ) => Promise<void>;
  updateTaskFields: (
    taskId: string,
    updates: {
      title?: string;
      description?: string;
      topic?: string;
      category?: string;
      scheduled_date?: string;
      estimated_minutes?: number;
      priority?: TaskPriority;
      notes?: string;
      reschedule_reason?: string;
    }
  ) => Promise<void>;
  createCustomTask: (payload: {
    title: string;
    description: string;
    topic: string;
    category: string;
    scheduled_date: string;
    estimated_minutes: number;
    priority: TaskPriority;
    notes?: string;
  }) => Promise<boolean>;
  deleteCustomTask: (taskId: string) => Promise<void>;
  runAutoReschedule: (opts?: {
    taskIds?: string[];
    reason?: string;
    allowNextWeekAfterSunday?: boolean;
  }) => Promise<AutoReschedulePlan | null>;
  saveSettings: (payload: Record<string, unknown>) => Promise<boolean>;
  resetSchedule: () => Promise<boolean>;
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

export function useWorkspace() {
  const ctx = React.useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}

export function WorkspaceProvider({
  initialSnapshot,
  children,
}: {
  initialSnapshot: WorkspaceSnapshot;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [snapshot, setSnapshot] = React.useState<WorkspaceSnapshot>(initialSnapshot);
  const [busyTaskId, setBusyTaskId] = React.useState<string | null>(null);
  const [isMutating, setIsMutating] = React.useState(false);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const [timer, setTimer] = React.useState<ActiveTimer>({
    taskId: null,
    taskTitle: "General GSoC Study",
    startedAtIso: "",
    elapsedSeconds: 0,
    running: false,
  });

  // Sync when server props update after router.refresh()
  React.useEffect(() => {
    setSnapshot(initialSnapshot);
  }, [initialSnapshot]);

  // Study timer interval
  React.useEffect(() => {
    if (!timer.running) return;
    const id = window.setInterval(() => {
      setTimer((prev) => ({ ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.running]);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = React.useCallback(
    (type: ToastMessage["type"], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const metrics = React.useMemo(
    () =>
      computeDashboardMetrics({
        profile: snapshot.profile,
        settings: snapshot.settings,
        phases: snapshot.phases,
        tasks: snapshot.tasks,
        completionHistory: snapshot.completionHistory,
        reschedulingHistory: snapshot.reschedulingHistory,
        studySessions: snapshot.studySessions,
        todayDate: snapshot.todayDate,
      }),
    [snapshot]
  );

  const reschedulePreview = React.useMemo(
    () =>
      planWeekendRescheduling({
        tasks: snapshot.tasks,
        history: snapshot.reschedulingHistory,
        referenceDate: snapshot.todayDate,
        saturdayCapacityMinutes: snapshot.settings.saturday_capacity_minutes,
        sundayCapacityMinutes: snapshot.settings.sunday_capacity_minutes,
      }),
    [snapshot]
  );

  const startTimer = React.useCallback((task?: TaskRecord | null) => {
    setTimer({
      taskId: task?.id ?? null,
      taskTitle: task?.title ?? "Focused Study Session",
      startedAtIso: new Date().toISOString(),
      elapsedSeconds: 0,
      running: true,
    });
  }, []);

  const pauseTimer = React.useCallback(() => {
    setTimer((prev) => ({ ...prev, running: false }));
  }, []);

  const resumeTimer = React.useCallback(() => {
    setTimer((prev) => ({ ...prev, running: true }));
  }, []);

  const discardTimer = React.useCallback(() => {
    setTimer({
      taskId: null,
      taskTitle: "General GSoC Study",
      startedAtIso: "",
      elapsedSeconds: 0,
      running: false,
    });
  }, []);

  const stopAndSaveTimer = React.useCallback(async () => {
    const minutes = Math.max(1, Math.round(timer.elapsedSeconds / 60));
    const startedAt = timer.startedAtIso || new Date().toISOString();
    const endedAt = new Date().toISOString();
    setIsMutating(true);
    try {
      const res = await fetch("/api/study-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task_id: timer.taskId,
          started_at: startedAt,
          ended_at: endedAt,
          duration_minutes: minutes,
          session_date: snapshot.todayDate,
          notes: `Logged via Study Timer (${timer.taskTitle})`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save study session");
      discardTimer();
      pushToast("success", `Saved ${minutes} min study session.`);
      router.refresh();
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Failed to save study session"
      );
    } finally {
      setIsMutating(false);
    }
  }, [discardTimer, pushToast, router, snapshot.todayDate, timer]);

  const updateTaskStatus = React.useCallback(
    async (
      taskId: string,
      status: TaskStatus,
      extra?: { rescheduleReason?: string }
    ) => {
      setBusyTaskId(taskId);
      try {
        const res = await fetch(`/api/tasks/${taskId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            reschedule_reason: extra?.rescheduleReason,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to update task status");
        setSnapshot((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? json.task : t)),
        }));
        pushToast(
          "success",
          status === "completed"
            ? "Task marked completed!"
            : status === "in_progress"
            ? "Task moved to In Progress."
            : "Task status updated."
        );
        router.refresh();
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Could not update task"
        );
      } finally {
        setBusyTaskId(null);
      }
    },
    [pushToast, router]
  );

  const updateTaskFields = React.useCallback(
    async (
      taskId: string,
      updates: {
        title?: string;
        description?: string;
        topic?: string;
        category?: string;
        scheduled_date?: string;
        estimated_minutes?: number;
        priority?: TaskPriority;
        notes?: string;
        reschedule_reason?: string;
      }
    ) => {
      setBusyTaskId(taskId);
      try {
        const res = await fetch(`/api/tasks/${taskId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to update task");
        setSnapshot((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? json.task : t)),
        }));
        pushToast("success", "Task saved.");
        router.refresh();
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Failed to save task"
        );
      } finally {
        setBusyTaskId(null);
      }
    },
    [pushToast, router]
  );

  const createCustomTask = React.useCallback(
    async (payload: {
      title: string;
      description: string;
      topic: string;
      category: string;
      scheduled_date: string;
      estimated_minutes: number;
      priority: TaskPriority;
      notes?: string;
    }) => {
      setIsMutating(true);
      try {
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to create task");
        setSnapshot((prev) => ({
          ...prev,
          tasks: [...prev.tasks, json.task],
        }));
        pushToast("success", "Custom task added to schedule.");
        router.refresh();
        return true;
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Failed to create task"
        );
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [pushToast, router]
  );

  const deleteCustomTask = React.useCallback(
    async (taskId: string) => {
      setBusyTaskId(taskId);
      try {
        const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to delete task");
        setSnapshot((prev) => ({
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== taskId),
        }));
        pushToast("success", "Custom task deleted.");
        router.refresh();
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Failed to delete task"
        );
      } finally {
        setBusyTaskId(null);
      }
    },
    [pushToast, router]
  );

  const runAutoReschedule = React.useCallback(
    async (opts?: {
      taskIds?: string[];
      reason?: string;
      allowNextWeekAfterSunday?: boolean;
    }): Promise<AutoReschedulePlan | null> => {
      setIsMutating(true);
      try {
        const res = await fetch("/api/reschedule/auto", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referenceDate: snapshot.todayDate,
            taskIds: opts?.taskIds,
            reason: opts?.reason,
            allowNextWeekAfterSunday: opts?.allowNextWeekAfterSunday ?? false,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Auto rescheduling failed");
        pushToast(json.appliedCount > 0 ? "success" : "info", json.message);
        router.refresh();
        return json.plan as AutoReschedulePlan;
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Auto rescheduling failed"
        );
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [pushToast, router, snapshot.todayDate]
  );

  const saveSettings = React.useCallback(
    async (payload: Record<string, unknown>) => {
      setIsMutating(true);
      try {
        const res = await fetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to save settings");
        pushToast("success", "Settings saved.");
        router.refresh();
        return true;
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Failed to save settings"
        );
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [pushToast, router]
  );

  const resetSchedule = React.useCallback(async () => {
    setIsMutating(true);
    try {
      const res = await fetch("/api/schedule/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to reset schedule");
      pushToast("success", "Schedule reset to the full 89-day GSoC 2027 plan.");
      router.refresh();
      return true;
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Failed to reset schedule"
      );
      return false;
    } finally {
      setIsMutating(false);
    }
  }, [pushToast, router]);

  return (
    <WorkspaceContext.Provider
      value={{
        snapshot,
        metrics,
        reschedulePreview,
        busyTaskId,
        isMutating,
        toasts,
        dismissToast,
        pushToast,
        timer,
        startTimer,
        pauseTimer,
        resumeTimer,
        stopAndSaveTimer,
        discardTimer,
        updateTaskStatus,
        updateTaskFields,
        createCustomTask,
        deleteCustomTask,
        runAutoReschedule,
        saveSettings,
        resetSchedule,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export type {
  UserProfile,
  UserSettings,
  PreparationPhase,
  TaskRecord,
  TaskPriority,
  TaskStatus,
  TaskCompletionHistory,
  TaskReschedulingHistory,
  StudySession,
};

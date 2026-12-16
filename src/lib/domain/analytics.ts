import {
  PreparationPhase,
  StudySession,
  TaskCompletionHistory,
  TaskRecord,
  TaskReschedulingHistory,
  UserProfile,
  UserSettings,
} from "../types/database";
import { GSOC_DEADLINE_DATE } from "./curriculum";
import { isTaskOverdue, computeWeekendCapacity } from "./rescheduler";
import {
  addDays,
  diffDays,
  getDayOfWeekName,
  getUpcomingWeekend,
  getWeekBounds,
} from "./timezone";

export interface DashboardMetrics {
  overallProgressPct: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  rescheduledTasks: number;
  totalStudyHours: number;
  totalStudyMinutes: number;
  remainingDaysToDeadline: number;
  studyStreakDays: number;
  todayTasks: TaskRecord[];
  todayTargetMinutes: number;
  todayActualMinutes: number;
  todayCompletedMinutes: number;
  weeklyOverview: {
    monday: string;
    sunday: string;
    plannedMinutes: number;
    completedMinutes: number;
    unfinishedTasksCount: number;
    upcomingWeekendMinutes: number;
    days: Array<{
      date: string;
      dayName: string;
      shortDay: string;
      plannedMinutes: number;
      completedMinutes: number;
      totalTasks: number;
      completedTasks: number;
      rescheduledTasks: number;
    }>;
  };
  subjectProgress: Array<{
    topic: string;
    totalTasks: number;
    completedTasks: number;
    completionPct: number;
    plannedMinutes: number;
    completedMinutes: number;
  }>;
  phaseProgress: Array<{
    phaseNumber: number;
    name: string;
    startDate: string;
    endDate: string;
    totalTasks: number;
    completedTasks: number;
    completionPct: number;
  }>;
  analytics: {
    overallCompletionPct: number;
    weeklyCompletionPct: number;
    averageDailyStudyHours: number;
    tasksRescheduledCount: number;
    tasksCompletedAfterReschedulingCount: number;
    mostProductiveDays: Array<{
      date: string;
      dayName: string;
      minutes: number;
      completedTasks: number;
    }>;
    dailyCompletionSeries: Array<{
      date: string;
      label: string;
      completed: number;
      pending: number;
      rescheduled: number;
    }>;
    weeklyProductivitySeries: Array<{
      weekLabel: string;
      plannedHours: number;
      completedHours: number;
      completionPct: number;
    }>;
    studyHoursOverTime: Array<{
      date: string;
      label: string;
      dailyHours: number;
      cumulativeHours: number;
    }>;
  };
}

function getEffectiveStudyMinutes(
  task: TaskRecord,
  sessionsByTask: Map<string, number>
): number {
  const sessionMins = sessionsByTask.get(task.id) ?? 0;
  if (task.actual_minutes > 0) return Math.max(task.actual_minutes, sessionMins);
  if (sessionMins > 0) return sessionMins;
  return task.status === "completed" ? task.estimated_minutes : 0;
}

export function calculateStudyStreak(
  tasks: TaskRecord[],
  completionHistory: TaskCompletionHistory[],
  studySessions: StudySession[],
  todayDate: string
): number {
  const activeDates = new Set<string>();

  for (const event of completionHistory) {
    if (event.event_type === "completed") {
      activeDates.add(event.completed_on_date);
    }
  }
  for (const task of tasks) {
    if (task.status === "completed") {
      if (task.completed_at) {
        activeDates.add(task.completed_at.slice(0, 10));
      } else {
        activeDates.add(task.scheduled_date);
      }
    }
  }
  for (const session of studySessions) {
    if (session.duration_minutes > 0) {
      activeDates.add(session.session_date);
    }
  }

  let streak = 0;
  // Start checking from today; if nothing logged today yet, check from yesterday so active morning streak isn't zeroed prematurely
  let cursor = activeDates.has(todayDate) ? todayDate : addDays(todayDate, -1);
  while (activeDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function computeDashboardMetrics(params: {
  profile: UserProfile;
  settings: UserSettings;
  phases: PreparationPhase[];
  tasks: TaskRecord[];
  completionHistory: TaskCompletionHistory[];
  reschedulingHistory: TaskReschedulingHistory[];
  studySessions: StudySession[];
  todayDate: string;
}): DashboardMetrics {
  const {
    profile,
    settings,
    phases,
    tasks,
    completionHistory,
    reschedulingHistory,
    studySessions,
    todayDate,
  } = params;

  const sessionsByTask = new Map<string, number>();
  const orphanSessionMinutesByDate = new Map<string, number>();
  for (const session of studySessions) {
    if (session.task_id) {
      sessionsByTask.set(
        session.task_id,
        (sessionsByTask.get(session.task_id) ?? 0) + session.duration_minutes
      );
    } else {
      orphanSessionMinutesByDate.set(
        session.session_date,
        (orphanSessionMinutesByDate.get(session.session_date) ?? 0) + session.duration_minutes
      );
    }
  }

  const uniqueTaskIds = new Set(tasks.map((t) => t.id));
  const completedTaskIds = new Set<string>();
  const completedRescheduledTaskIds = new Set<string>();

  for (const task of tasks) {
    if (task.status === "completed") {
      completedTaskIds.add(task.id);
      if (task.is_rescheduled || task.reschedule_count > 0) {
        completedRescheduledTaskIds.add(task.id);
      }
    }
  }

  // Cross-check completion history records for original task IDs that are currently completed
  const historyCompletedMap = new Map<string, TaskCompletionHistory>();
  for (const event of completionHistory) {
    if (event.event_type === "completed" && uniqueTaskIds.has(event.task_id)) {
      historyCompletedMap.set(event.task_id, event);
    }
  }

  const totalTasks = uniqueTaskIds.size;
  const completedTasks = completedTaskIds.size;
  const pendingTasks = tasks.filter((t) => t.status !== "completed").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t, todayDate)).length;

  const rescheduledTaskIds = new Set<string>();
  for (const task of tasks) {
    if (task.is_rescheduled || task.reschedule_count > 0 || task.status === "rescheduled") {
      rescheduledTaskIds.add(task.id);
    }
  }
  for (const rh of reschedulingHistory) {
    if (uniqueTaskIds.has(rh.task_id)) {
      rescheduledTaskIds.add(rh.task_id);
    }
  }

  const overallProgressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 1000) / 10 : 0;

  let totalStudyMinutes = 0;
  for (const task of tasks) {
    totalStudyMinutes += getEffectiveStudyMinutes(task, sessionsByTask);
  }
  for (const mins of orphanSessionMinutesByDate.values()) {
    totalStudyMinutes += mins;
  }
  const totalStudyHours = Math.round((totalStudyMinutes / 60) * 10) / 10;

  const deadline = profile.target_deadline || GSOC_DEADLINE_DATE;
  const remainingDaysToDeadline = Math.max(0, diffDays(todayDate, deadline));

  const todayTasks = tasks
    .filter((t) => t.scheduled_date === todayDate)
    .sort((a, b) => a.estimated_minutes - b.estimated_minutes);

  const todayActualMinutes =
    todayTasks.reduce((sum, t) => sum + getEffectiveStudyMinutes(t, sessionsByTask), 0) +
    (orphanSessionMinutesByDate.get(todayDate) ?? 0);
  const todayCompletedMinutes = todayTasks
    .filter((t) => t.status === "completed")
    .reduce((sum, t) => sum + t.estimated_minutes, 0);

  // Weekly overview
  const week = getWeekBounds(todayDate);
  const weekDays = week.days.map((dateStr) => {
    const dayTasks = tasks.filter((t) => t.scheduled_date === dateStr);
    const plannedMinutes = dayTasks.reduce((s, t) => s + t.estimated_minutes, 0);
    const completedMinutes = dayTasks
      .filter((t) => t.status === "completed")
      .reduce((s, t) => s + getEffectiveStudyMinutes(t, sessionsByTask), 0);
    const dayName = getDayOfWeekName(dateStr);
    return {
      date: dateStr,
      dayName,
      shortDay: dayName.slice(0, 3),
      plannedMinutes,
      completedMinutes,
      totalTasks: dayTasks.length,
      completedTasks: dayTasks.filter((t) => t.status === "completed").length,
      rescheduledTasks: dayTasks.filter((t) => t.is_rescheduled || t.status === "rescheduled")
        .length,
    };
  });

  const weeklyPlannedMinutes = weekDays.reduce((s, d) => s + d.plannedMinutes, 0);
  const weeklyCompletedMinutes = weekDays.reduce((s, d) => s + d.completedMinutes, 0);
  const weeklyTotalTasks = weekDays.reduce((s, d) => s + d.totalTasks, 0);
  const weeklyCompletedTasks = weekDays.reduce((s, d) => s + d.completedTasks, 0);
  const weeklyCompletionPct =
    weeklyTotalTasks > 0
      ? Math.round((weeklyCompletedTasks / weeklyTotalTasks) * 1000) / 10
      : 0;

  const upcomingWeekend = getUpcomingWeekend(todayDate);
  const weekendCap = computeWeekendCapacity(
    tasks,
    upcomingWeekend.saturday,
    upcomingWeekend.sunday,
    settings.saturday_capacity_minutes,
    settings.sunday_capacity_minutes
  );

  // Subject-wise progress (by topic)
  const topicMap = new Map<
    string,
    {
      totalTasks: number;
      completedTasks: number;
      plannedMinutes: number;
      completedMinutes: number;
    }
  >();

  for (const task of tasks) {
    const current = topicMap.get(task.topic) ?? {
      totalTasks: 0,
      completedTasks: 0,
      plannedMinutes: 0,
      completedMinutes: 0,
    };
    current.totalTasks += 1;
    current.plannedMinutes += task.estimated_minutes;
    if (task.status === "completed") {
      current.completedTasks += 1;
      current.completedMinutes += getEffectiveStudyMinutes(task, sessionsByTask);
    }
    topicMap.set(task.topic, current);
  }

  const subjectProgress = Array.from(topicMap.entries())
    .map(([topic, stats]) => ({
      topic,
      ...stats,
      completionPct:
        stats.totalTasks > 0
          ? Math.round((stats.completedTasks / stats.totalTasks) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => b.totalTasks - a.totalTasks);

  // Phase progress
  const phaseProgress = phases
    .slice()
    .sort((a, b) => a.phase_number - b.phase_number)
    .map((phase) => {
      const phaseTasks = tasks.filter(
        (t) =>
          t.phase_id === phase.id ||
          (t.original_scheduled_date >= phase.start_date &&
            t.original_scheduled_date <= phase.end_date)
      );
      const completed = phaseTasks.filter((t) => t.status === "completed").length;
      return {
        phaseNumber: phase.phase_number,
        name: phase.name,
        startDate: phase.start_date,
        endDate: phase.end_date,
        totalTasks: phaseTasks.length,
        completedTasks: completed,
        completionPct:
          phaseTasks.length > 0
            ? Math.round((completed / phaseTasks.length) * 1000) / 10
            : 0,
      };
    });

  // Daily series & study hours over time
  const dateBuckets = new Map<
    string,
    { completed: number; pending: number; rescheduled: number; minutes: number }
  >();
  for (const task of tasks) {
    const d = task.scheduled_date;
    const bucket = dateBuckets.get(d) ?? {
      completed: 0,
      pending: 0,
      rescheduled: 0,
      minutes: 0,
    };
    if (task.status === "completed") {
      bucket.completed += 1;
      bucket.minutes += getEffectiveStudyMinutes(task, sessionsByTask);
    } else if (task.status === "rescheduled" || task.is_rescheduled) {
      bucket.rescheduled += 1;
      bucket.pending += 1;
    } else {
      bucket.pending += 1;
    }
    dateBuckets.set(d, bucket);
  }
  for (const [d, mins] of orphanSessionMinutesByDate.entries()) {
    const bucket = dateBuckets.get(d) ?? {
      completed: 0,
      pending: 0,
      rescheduled: 0,
      minutes: 0,
    };
    bucket.minutes += mins;
    dateBuckets.set(d, bucket);
  }

  const sortedDates = Array.from(dateBuckets.keys()).sort();
  let runningMinutes = 0;
  const studyHoursOverTime: DashboardMetrics["analytics"]["studyHoursOverTime"] = [];
  const dailyCompletionSeries: DashboardMetrics["analytics"]["dailyCompletionSeries"] = [];

  for (const d of sortedDates) {
    const b = dateBuckets.get(d)!;
    runningMinutes += b.minutes;
    const label = d.slice(5); // MM-DD
    dailyCompletionSeries.push({
      date: d,
      label,
      completed: b.completed,
      pending: b.pending,
      rescheduled: b.rescheduled,
    });
    studyHoursOverTime.push({
      date: d,
      label,
      dailyHours: Math.round((b.minutes / 60) * 100) / 100,
      cumulativeHours: Math.round((runningMinutes / 60) * 10) / 10,
    });
  }

  // Weekly productivity series grouped by Monday
  const weekBuckets = new Map<
    string,
    { plannedMinutes: number; completedMinutes: number; total: number; completed: number }
  >();
  for (const task of tasks) {
    const monday = getWeekBounds(task.scheduled_date).monday;
    const wb = weekBuckets.get(monday) ?? {
      plannedMinutes: 0,
      completedMinutes: 0,
      total: 0,
      completed: 0,
    };
    wb.plannedMinutes += task.estimated_minutes;
    wb.total += 1;
    if (task.status === "completed") {
      wb.completed += 1;
      wb.completedMinutes += getEffectiveStudyMinutes(task, sessionsByTask);
    }
    weekBuckets.set(monday, wb);
  }

  const weeklyProductivitySeries = Array.from(weekBuckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monday, wb], idx) => ({
      weekLabel: `W${idx + 1} (${monday.slice(5)})`,
      plannedHours: Math.round((wb.plannedMinutes / 60) * 10) / 10,
      completedHours: Math.round((wb.completedMinutes / 60) * 10) / 10,
      completionPct: wb.total > 0 ? Math.round((wb.completed / wb.total) * 100) : 0,
    }));

  // Most productive days
  const mostProductiveDays = sortedDates
    .map((d) => {
      const b = dateBuckets.get(d)!;
      return {
        date: d,
        dayName: getDayOfWeekName(d),
        minutes: b.minutes,
        completedTasks: b.completed,
      };
    })
    .filter((d) => d.minutes > 0 || d.completedTasks > 0)
    .sort((a, b) => b.minutes - a.minutes || b.completedTasks - a.completedTasks)
    .slice(0, 7);

  const activeStudyDaysCount = new Set(
    sortedDates.filter((d) => (dateBuckets.get(d)?.minutes ?? 0) > 0)
  ).size;
  const averageDailyStudyHours =
    activeStudyDaysCount > 0
      ? Math.round((totalStudyMinutes / 60 / activeStudyDaysCount) * 100) / 100
      : 0;

  return {
    overallProgressPct,
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    rescheduledTasks: rescheduledTaskIds.size,
    totalStudyHours,
    totalStudyMinutes,
    remainingDaysToDeadline,
    studyStreakDays: calculateStudyStreak(
      tasks,
      completionHistory,
      studySessions,
      todayDate
    ),
    todayTasks,
    todayTargetMinutes: profile.daily_study_target_minutes,
    todayActualMinutes,
    todayCompletedMinutes,
    weeklyOverview: {
      monday: week.monday,
      sunday: week.sunday,
      plannedMinutes: weeklyPlannedMinutes,
      completedMinutes: weeklyCompletedMinutes,
      unfinishedTasksCount: weeklyTotalTasks - weeklyCompletedTasks,
      upcomingWeekendMinutes:
        weekendCap.saturdayTotalMinutes + weekendCap.sundayTotalMinutes,
      days: weekDays,
    },
    subjectProgress,
    phaseProgress,
    analytics: {
      overallCompletionPct: overallProgressPct,
      weeklyCompletionPct,
      averageDailyStudyHours,
      tasksRescheduledCount: rescheduledTaskIds.size,
      tasksCompletedAfterReschedulingCount: completedRescheduledTaskIds.size,
      mostProductiveDays,
      dailyCompletionSeries,
      weeklyProductivitySeries,
      studyHoursOverTime,
    },
  };
}

function csvEscape(value: string | number | boolean | null): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildProgressCsv(tasks: TaskRecord[]): string {
  const headers = [
    "Task ID",
    "Scheduled Date",
    "Original Scheduled Date",
    "Day of Week",
    "Topic",
    "Category",
    "Title",
    "Priority",
    "Status",
    "Estimated Minutes",
    "Actual Minutes",
    "Rescheduled",
    "Reschedule Count",
    "Completed At",
    "Notes",
  ];

  const rows = tasks
    .slice()
    .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))
    .map((t) =>
      [
        t.id,
        t.scheduled_date,
        t.original_scheduled_date,
        t.day_of_week,
        t.topic,
        t.category,
        t.title,
        t.priority,
        t.status,
        t.estimated_minutes,
        t.actual_minutes,
        t.is_rescheduled,
        t.reschedule_count,
        t.completed_at ?? "",
        t.notes,
      ]
        .map(csvEscape)
        .join(",")
    );

  return [headers.join(","), ...rows].join("\n");
}

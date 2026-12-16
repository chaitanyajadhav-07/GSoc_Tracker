import {
  TaskPriority,
  TaskRecord,
  TaskReschedulingHistory,
} from "../types/database";
import {
  getDayOfWeekIndex,
  getDayOfWeekName,
  getUpcomingWeekend,
  getWeekBounds,
  isWeekendDate,
} from "./timezone";

export const DEFAULT_SATURDAY_CAPACITY_MINUTES = 240; // 4 hours
export const DEFAULT_SUNDAY_CAPACITY_MINUTES = 240; // 4 hours

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export interface RescheduleAssignment {
  taskId: string;
  title: string;
  fromDate: string;
  toDate: string;
  originalScheduledDate: string;
  estimatedMinutes: number;
  priority: TaskPriority;
  reason: string;
  weekendKey: string;
}

export interface WeekendCapacitySummary {
  saturdayDate: string;
  sundayDate: string;
  weekendKey: string;
  saturdayCapacityMinutes: number;
  sundayCapacityMinutes: number;
  saturdayExistingMinutes: number;
  sundayExistingMinutes: number;
  saturdayRescheduledMinutes: number;
  sundayRescheduledMinutes: number;
  saturdayTotalMinutes: number;
  sundayTotalMinutes: number;
  saturdayRemainingMinutes: number;
  sundayRemainingMinutes: number;
  totalAvailableMinutes: number;
}

export interface AutoReschedulePlan {
  referenceDate: string;
  targetWeekend: {
    saturday: string;
    sunday: string;
    weekendKey: string;
    usableDates: string[];
  };
  assignments: RescheduleAssignment[];
  overflowTasks: TaskRecord[];
  postSundayTasks: TaskRecord[];
  skippedAlreadyRescheduled: TaskRecord[];
  totalEligibleMinutes: number;
  scheduledMinutes: number;
  overflowMinutes: number;
  capacityBefore: WeekendCapacitySummary;
  capacityAfter: WeekendCapacitySummary;
}

export interface RescheduleEngineOptions {
  tasks: TaskRecord[];
  history: TaskReschedulingHistory[];
  referenceDate: string;
  saturdayCapacityMinutes?: number;
  sundayCapacityMinutes?: number;
  taskIdsFilter?: string[];
  reason?: string;
  allowNextWeekAfterSunday?: boolean;
}

export function isTaskOverdue(task: TaskRecord, referenceDate: string): boolean {
  if (task.status === "completed") return false;
  return task.scheduled_date < referenceDate;
}

function hasAutoHistoryForWeekend(
  taskId: string,
  weekendKey: string,
  history: TaskReschedulingHistory[]
): boolean {
  return history.some(
    (entry) =>
      entry.task_id === taskId &&
      entry.rescheduled_by === "auto" &&
      entry.weekend_key === weekendKey
  );
}

function hasExactTransitionHistory(
  taskId: string,
  fromDate: string,
  toDate: string,
  history: TaskReschedulingHistory[]
): boolean {
  return history.some(
    (entry) =>
      entry.task_id === taskId &&
      entry.from_date === fromDate &&
      entry.to_date === toDate
  );
}

export function computeWeekendCapacity(
  tasks: TaskRecord[],
  saturdayDate: string,
  sundayDate: string,
  saturdayCapacityMinutes = DEFAULT_SATURDAY_CAPACITY_MINUTES,
  sundayCapacityMinutes = DEFAULT_SUNDAY_CAPACITY_MINUTES
): WeekendCapacitySummary {
  let saturdayExistingMinutes = 0;
  let sundayExistingMinutes = 0;
  let saturdayRescheduledMinutes = 0;
  let sundayRescheduledMinutes = 0;

  for (const task of tasks) {
    if (task.scheduled_date === saturdayDate) {
      if (task.is_rescheduled || task.status === "rescheduled") {
        saturdayRescheduledMinutes += task.estimated_minutes;
      } else {
        saturdayExistingMinutes += task.estimated_minutes;
      }
    } else if (task.scheduled_date === sundayDate) {
      if (task.is_rescheduled || task.status === "rescheduled") {
        sundayRescheduledMinutes += task.estimated_minutes;
      } else {
        sundayExistingMinutes += task.estimated_minutes;
      }
    }
  }

  const saturdayTotalMinutes = saturdayExistingMinutes + saturdayRescheduledMinutes;
  const sundayTotalMinutes = sundayExistingMinutes + sundayRescheduledMinutes;
  const saturdayRemainingMinutes = Math.max(0, saturdayCapacityMinutes - saturdayTotalMinutes);
  const sundayRemainingMinutes = Math.max(0, sundayCapacityMinutes - sundayTotalMinutes);

  return {
    saturdayDate,
    sundayDate,
    weekendKey: `${saturdayDate}_${sundayDate}`,
    saturdayCapacityMinutes,
    sundayCapacityMinutes,
    saturdayExistingMinutes,
    sundayExistingMinutes,
    saturdayRescheduledMinutes,
    sundayRescheduledMinutes,
    saturdayTotalMinutes,
    sundayTotalMinutes,
    saturdayRemainingMinutes,
    sundayRemainingMinutes,
    totalAvailableMinutes: saturdayRemainingMinutes + sundayRemainingMinutes,
  };
}

/**
 * Pure, deterministic Automatic Weekend Rescheduling Engine.
 * - Never touches completed tasks.
 * - Preserves original_scheduled_date, estimated_minutes, and priority.
 * - Prevents duplicate rescheduling in the same weekend or identical from->to transitions.
 * - Prefers Saturday first (up to 4h), then Sunday (up to 4h), and packs across both days.
 * - Separates tasks left unfinished after Sunday so user can make a new next-week decision.
 */
export function planWeekendRescheduling(
  options: RescheduleEngineOptions
): AutoReschedulePlan {
  const {
    tasks,
    history,
    referenceDate,
    saturdayCapacityMinutes = DEFAULT_SATURDAY_CAPACITY_MINUTES,
    sundayCapacityMinutes = DEFAULT_SUNDAY_CAPACITY_MINUTES,
    taskIdsFilter,
    reason = "Unfinished weekday task automatically moved to upcoming weekend",
    allowNextWeekAfterSunday = false,
  } = options;

  const refDow = getDayOfWeekIndex(referenceDate);
  const targetWeekend = getUpcomingWeekend(referenceDate, {
    includeTodayIfWeekend: true,
    nextWeekAfterSunday: allowNextWeekAfterSunday && refDow === 0,
  });

  const capacityBefore = computeWeekendCapacity(
    tasks,
    targetWeekend.saturday,
    targetWeekend.sunday,
    saturdayCapacityMinutes,
    sundayCapacityMinutes
  );

  const filterSet = taskIdsFilter ? new Set(taskIdsFilter) : null;

  const eligibleTasks: TaskRecord[] = [];
  const postSundayTasks: TaskRecord[] = [];
  const skippedAlreadyRescheduled: TaskRecord[] = [];

  for (const task of tasks) {
    if (filterSet && !filterSet.has(task.id)) continue;
    if (task.status === "completed") continue;
    if (task.scheduled_date >= referenceDate) continue;

    const scheduledOnWeekend = isWeekendDate(task.scheduled_date);

    // If a task was scheduled on a past weekend (Saturday/Sunday) and Sunday of that week has passed
    if (scheduledOnWeekend) {
      const taskWeekSunday = getWeekBounds(task.scheduled_date).sunday;
      if (referenceDate > taskWeekSunday) {
        if (allowNextWeekAfterSunday) {
          if (
            task.last_rescheduled_weekend === targetWeekend.weekendKey ||
            hasAutoHistoryForWeekend(task.id, targetWeekend.weekendKey, history)
          ) {
            skippedAlreadyRescheduled.push(task);
          } else {
            eligibleTasks.push(task);
          }
        } else {
          postSundayTasks.push(task);
        }
      }
      continue;
    }

    // Weekday task is overdue (`scheduled_date < referenceDate`).
    // Never reschedule repeatedly if it was already rescheduled for this weekend or already rescheduled once unless explicitly requested after Sunday.
    if (
      task.is_rescheduled ||
      task.status === "rescheduled" ||
      task.last_rescheduled_weekend === targetWeekend.weekendKey ||
      hasAutoHistoryForWeekend(task.id, targetWeekend.weekendKey, history)
    ) {
      skippedAlreadyRescheduled.push(task);
      continue;
    }

    eligibleTasks.push(task);
  }

  // Sort by Priority (critical -> low), then original scheduled date (oldest first), then shorter/longer fit stability
  eligibleTasks.sort((a, b) => {
    const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    if (pDiff !== 0) return pDiff;
    if (a.original_scheduled_date !== b.original_scheduled_date) {
      return a.original_scheduled_date.localeCompare(b.original_scheduled_date);
    }
    return a.estimated_minutes - b.estimated_minutes;
  });

  // Track mutable remaining capacity for usable target weekend dates (Saturday preferred first)
  const slotRemaining = new Map<string, number>();
  for (const dateStr of targetWeekend.usableDates) {
    if (dateStr === targetWeekend.saturday) {
      slotRemaining.set(dateStr, capacityBefore.saturdayRemainingMinutes);
    } else if (dateStr === targetWeekend.sunday) {
      slotRemaining.set(dateStr, capacityBefore.sundayRemainingMinutes);
    }
  }

  const assignments: RescheduleAssignment[] = [];
  const overflowTasks: TaskRecord[] = [];

  for (const task of eligibleTasks) {
    let placed = false;

    for (const targetDate of targetWeekend.usableDates) {
      const remaining = slotRemaining.get(targetDate) ?? 0;
      if (
        remaining >= task.estimated_minutes &&
        !hasExactTransitionHistory(task.id, task.scheduled_date, targetDate, history)
      ) {
        slotRemaining.set(targetDate, remaining - task.estimated_minutes);
        assignments.push({
          taskId: task.id,
          title: task.title,
          fromDate: task.scheduled_date,
          toDate: targetDate,
          originalScheduledDate: task.original_scheduled_date,
          estimatedMinutes: task.estimated_minutes,
          priority: task.priority,
          reason,
          weekendKey: targetWeekend.weekendKey,
        });
        placed = true;
        break;
      }
    }

    if (!placed) {
      overflowTasks.push(task);
    }
  }

  // Simulate post-plan task state to compute exact capacityAfter
  const assignmentMap = new Map(assignments.map((a) => [a.taskId, a]));
  const simulatedTasks = tasks.map((task) => {
    const assigned = assignmentMap.get(task.id);
    if (!assigned) return task;
    return {
      ...task,
      scheduled_date: assigned.toDate,
      day_of_week: getDayOfWeekName(assigned.toDate),
      status: "rescheduled" as const,
      is_rescheduled: true,
      reschedule_count: task.reschedule_count + 1,
      last_rescheduled_weekend: assigned.weekendKey,
    };
  });

  const capacityAfter = computeWeekendCapacity(
    simulatedTasks,
    targetWeekend.saturday,
    targetWeekend.sunday,
    saturdayCapacityMinutes,
    sundayCapacityMinutes
  );

  const totalEligibleMinutes = eligibleTasks.reduce(
    (sum, t) => sum + t.estimated_minutes,
    0
  );
  const scheduledMinutes = assignments.reduce(
    (sum, a) => sum + a.estimatedMinutes,
    0
  );
  const overflowMinutes = overflowTasks.reduce(
    (sum, t) => sum + t.estimated_minutes,
    0
  );

  return {
    referenceDate,
    targetWeekend,
    assignments,
    overflowTasks,
    postSundayTasks,
    skippedAlreadyRescheduled,
    totalEligibleMinutes,
    scheduledMinutes,
    overflowMinutes,
    capacityBefore,
    capacityAfter,
  };
}

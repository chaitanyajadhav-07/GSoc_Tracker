import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildProgressCsv, computeDashboardMetrics } from "../lib/domain/analytics";
import { getDayOfWeekName } from "../lib/domain/timezone";
import { createTaskSchema, updateSettingsSchema } from "../lib/domain/validation";
import {
  PreparationPhase,
  TaskCompletionHistory,
  TaskRecord,
  UserProfile,
  UserSettings,
} from "../lib/types/database";

const mockProfile: UserProfile = {
  id: "p1",
  user_id: "u1",
  goal: "Google Summer of Code 2027",
  start_date: "2027-01-01",
  target_deadline: "2027-03-30",
  programming_language: "C++",
  current_level: "Intermediate",
  github_experience: "Already contributed",
  interests: "Exploring different open-source domains",
  daily_study_target_minutes: 120,
  weekly_study_target_minutes: 840,
  timezone: "Asia/Kolkata",
  focus_topics: ["Modern C++"],
  schedule_initialized: true,
  created_at: "2027-01-01T00:00:00Z",
  updated_at: "2027-01-01T00:00:00Z",
};

const mockSettings: UserSettings = {
  id: "s1",
  user_id: "u1",
  theme: "system",
  saturday_capacity_minutes: 240,
  sunday_capacity_minutes: 240,
  weekly_goal_tasks: 14,
  daily_reminder_enabled: true,
  daily_reminder_time: "20:00",
  weekend_recovery_alerts: true,
  auto_reschedule_prompt: true,
  created_at: "2027-01-01T00:00:00Z",
  updated_at: "2027-01-01T00:00:00Z",
};

const mockPhases: PreparationPhase[] = [
  {
    id: "ph1",
    user_id: "u1",
    phase_number: 1,
    name: "Phase 1: Technical Foundation",
    description: "C++",
    start_date: "2027-01-01",
    end_date: "2027-01-31",
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
  },
];

function task(
  id: string,
  date: string,
  status: TaskRecord["status"],
  extra?: Partial<TaskRecord>
): TaskRecord {
  return {
    id,
    user_id: "u1",
    phase_id: "ph1",
    seed_key: id,
    title: `Task ${id}`,
    description: "Desc",
    topic: "Modern C++",
    category: "Modern C++",
    scheduled_date: date,
    original_scheduled_date: date,
    day_of_week: getDayOfWeekName(date),
    estimated_minutes: 60,
    actual_minutes: status === "completed" ? 60 : 0,
    priority: "medium",
    status,
    is_custom: false,
    is_rescheduled: false,
    reschedule_count: 0,
    last_rescheduled_weekend: null,
    notes: "",
    completed_at: status === "completed" ? `${date}T12:00:00Z` : null,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
    ...extra,
  };
}

describe("Analytics, Validation & CSV Export", () => {
  it("computes accurate percentages, streaks, overdue counts, and rescheduled completions", () => {
    const tasks: TaskRecord[] = [
      task("t1", "2027-01-04", "completed"),
      task("t2", "2027-01-05", "completed", {
        is_rescheduled: true,
        reschedule_count: 1,
        original_scheduled_date: "2027-01-04",
      }),
      task("t3", "2027-01-05", "not_started"),
      task("t4", "2027-01-06", "in_progress"),
    ];

    const history: TaskCompletionHistory[] = [
      {
        id: "c1",
        user_id: "u1",
        task_id: "t1",
        event_type: "completed",
        completed_on_date: "2027-01-04",
        was_rescheduled: false,
        minutes_logged: 60,
        recorded_at: "2027-01-04T12:00:00Z",
      },
      {
        id: "c2",
        user_id: "u1",
        task_id: "t2",
        event_type: "completed",
        completed_on_date: "2027-01-05",
        was_rescheduled: true,
        minutes_logged: 60,
        recorded_at: "2027-01-05T12:00:00Z",
      },
    ];

    const metrics = computeDashboardMetrics({
      profile: mockProfile,
      settings: mockSettings,
      phases: mockPhases,
      tasks,
      completionHistory: history,
      reschedulingHistory: [],
      studySessions: [],
      todayDate: "2027-01-06",
    });

    assert.equal(metrics.totalTasks, 4);
    assert.equal(metrics.completedTasks, 2);
    assert.equal(metrics.overallProgressPct, 50);
    assert.equal(metrics.overdueTasks, 1);
    assert.equal(metrics.inProgressTasks, 1);
    assert.equal(metrics.studyStreakDays, 2);
    assert.equal(metrics.analytics.tasksRescheduledCount, 1);
    assert.equal(metrics.analytics.tasksCompletedAfterReschedulingCount, 1);
    assert.equal(metrics.remainingDaysToDeadline, 83);
  });

  it("exports valid RFC-4180 CSV with escaped quotes and commas", () => {
    const csv = buildProgressCsv([
      task("t1", "2027-01-04", "completed", {
        title: 'Learn "RAII", smart pointers',
        notes: "Reviewed unique_ptr",
      }),
    ]);
    const lines = csv.split("\n");
    assert.equal(lines.length, 2);
    assert.ok(lines[1].includes('"Learn ""RAII"", smart pointers"'));
  });

  it("validates task creation and settings payloads via Zod", () => {
    const validTask = createTaskSchema.safeParse({
      title: "Solve Dijkstra in C++",
      description: "Practice priority queue implementation",
      topic: "Data Structures and Algorithms",
      category: "DSA",
      scheduled_date: "2027-01-12",
      estimated_minutes: 45,
      priority: "high",
    });
    assert.equal(validTask.success, true);

    const badTask = createTaskSchema.safeParse({
      title: "A",
      scheduled_date: "01-12-2027",
      estimated_minutes: 2,
    });
    assert.equal(badTask.success, false);

    const validSettings = updateSettingsSchema.safeParse({
      saturday_capacity_minutes: 240,
      daily_reminder_time: "20:00",
    });
    assert.equal(validSettings.success, true);
  });
});

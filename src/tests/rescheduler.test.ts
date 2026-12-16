import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { planWeekendRescheduling } from "../lib/domain/rescheduler";
import { getDayOfWeekName, getTodayInTimeZone } from "../lib/domain/timezone";
import { TaskRecord, TaskReschedulingHistory } from "../lib/types/database";

function makeTask(
  overrides: Partial<TaskRecord> & { id: string; scheduled_date: string }
): TaskRecord {
  return {
    user_id: "user-1",
    phase_id: "phase-1",
    seed_key: overrides.id,
    title: `Task ${overrides.id}`,
    description: "Description",
    topic: "Modern C++",
    category: "Modern C++",
    original_scheduled_date: overrides.original_scheduled_date ?? overrides.scheduled_date,
    day_of_week: getDayOfWeekName(overrides.scheduled_date),
    estimated_minutes: 60,
    actual_minutes: 0,
    priority: "medium",
    status: "not_started",
    is_custom: false,
    is_rescheduled: false,
    reschedule_count: 0,
    last_rescheduled_weekend: null,
    notes: "",
    completed_at: null,
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("Automatic Weekend Rescheduling Engine", () => {
  it("moves only incomplete Monday tasks to Saturday first while keeping completed tasks untouched", () => {
    const tasks: TaskRecord[] = [
      makeTask({
        id: "stl",
        scheduled_date: "2027-01-04",
        title: "Learn STL",
        estimated_minutes: 45,
        status: "completed",
      }),
      makeTask({
        id: "dsa",
        scheduled_date: "2027-01-04",
        title: "Solve DSA problems",
        estimated_minutes: 45,
        status: "not_started",
      }),
      makeTask({
        id: "docs",
        scheduled_date: "2027-01-04",
        title: "Read documentation",
        estimated_minutes: 30,
        status: "in_progress",
      }),
    ];

    const plan = planWeekendRescheduling({
      tasks,
      history: [],
      referenceDate: "2027-01-05",
    });

    assert.equal(plan.assignments.length, 2);
    assert.deepEqual(
      plan.assignments.map((a) => a.taskId).sort(),
      ["docs", "dsa"]
    );
    assert.ok(plan.assignments.every((a) => a.toDate === "2027-01-09"));
    assert.equal(
      plan.assignments.find((a) => a.taskId === "dsa")?.originalScheduledDate,
      "2027-01-04"
    );
  });

  it("fills Saturday up to 4 hours (240 min), spills to Sunday (240 min), and surfaces >8h overflow", () => {
    const tasks: TaskRecord[] = [
      makeTask({ id: "t1", scheduled_date: "2027-01-04", estimated_minutes: 120, priority: "critical" }),
      makeTask({ id: "t2", scheduled_date: "2027-01-05", estimated_minutes: 120, priority: "high" }),
      makeTask({ id: "t3", scheduled_date: "2027-01-06", estimated_minutes: 120, priority: "high" }),
      makeTask({ id: "t4", scheduled_date: "2027-01-07", estimated_minutes: 120, priority: "medium" }),
      makeTask({ id: "t5", scheduled_date: "2027-01-08", estimated_minutes: 90, priority: "low" }),
    ];

    const plan = planWeekendRescheduling({
      tasks,
      history: [],
      referenceDate: "2027-01-09",
    });

    const satMinutes = plan.assignments
      .filter((a) => a.toDate === "2027-01-09")
      .reduce((s, a) => s + a.estimatedMinutes, 0);
    const sunMinutes = plan.assignments
      .filter((a) => a.toDate === "2027-01-10")
      .reduce((s, a) => s + a.estimatedMinutes, 0);

    assert.equal(satMinutes, 240);
    assert.equal(sunMinutes, 240);
    assert.deepEqual(
      plan.overflowTasks.map((t) => t.id),
      ["t5"]
    );
    assert.equal(plan.overflowMinutes, 90);
  });

  it("never reschedules already-rescheduled tasks repeatedly during the same week", () => {
    const tasks: TaskRecord[] = [
      makeTask({
        id: "already",
        scheduled_date: "2027-01-04",
        is_rescheduled: true,
        status: "rescheduled",
        reschedule_count: 1,
        last_rescheduled_weekend: "2027-01-09_2027-01-10",
      }),
    ];
    const history: TaskReschedulingHistory[] = [
      {
        id: "h1",
        user_id: "user-1",
        task_id: "already",
        from_date: "2027-01-04",
        to_date: "2027-01-09",
        reason: "Initial move",
        rescheduled_by: "auto",
        weekend_key: "2027-01-09_2027-01-10",
        rescheduled_at: "2027-01-05T10:00:00Z",
      },
    ];

    const plan = planWeekendRescheduling({
      tasks,
      history,
      referenceDate: "2027-01-06",
    });

    assert.equal(plan.assignments.length, 0);
    assert.equal(plan.skippedAlreadyRescheduled.length, 1);
  });

  it("handles month transitions and year transitions cleanly", () => {
    const janTasks: TaskRecord[] = [
      makeTask({ id: "jan-fri", scheduled_date: "2027-01-29", estimated_minutes: 180 }),
      makeTask({ id: "jan-thu", scheduled_date: "2027-01-28", estimated_minutes: 120 }),
    ];

    const janPlan = planWeekendRescheduling({
      tasks: janTasks,
      history: [],
      referenceDate: "2027-01-30",
    });
    assert.equal(janPlan.targetWeekend.saturday, "2027-01-30");
    assert.equal(janPlan.targetWeekend.sunday, "2027-01-31");
    assert.equal(janPlan.assignments.find((a) => a.taskId === "jan-thu")?.toDate, "2027-01-30");
    assert.equal(janPlan.assignments.find((a) => a.taskId === "jan-fri")?.toDate, "2027-01-31");

    const yearTasks: TaskRecord[] = [
      makeTask({ id: "dec-31", scheduled_date: "2026-12-31", estimated_minutes: 60 }),
    ];
    const yearPlan = planWeekendRescheduling({
      tasks: yearTasks,
      history: [],
      referenceDate: "2027-01-01",
    });
    assert.equal(yearPlan.assignments[0].toDate, "2027-01-02");
  });

  it("flags tasks left unfinished after Sunday for a new next-week decision", () => {
    const tasks: TaskRecord[] = [
      makeTask({
        id: "post-sun",
        scheduled_date: "2027-01-10",
        original_scheduled_date: "2027-01-06",
        status: "rescheduled",
        is_rescheduled: true,
        reschedule_count: 1,
        last_rescheduled_weekend: "2027-01-09_2027-01-10",
      }),
    ];

    const promptPlan = planWeekendRescheduling({
      tasks,
      history: [],
      referenceDate: "2027-01-11",
      allowNextWeekAfterSunday: false,
    });
    assert.equal(promptPlan.assignments.length, 0);
    assert.deepEqual(
      promptPlan.postSundayTasks.map((t) => t.id),
      ["post-sun"]
    );

    const confirmedPlan = planWeekendRescheduling({
      tasks,
      history: [],
      referenceDate: "2027-01-11",
      allowNextWeekAfterSunday: true,
    });
    assert.equal(confirmedPlan.assignments.length, 1);
    assert.equal(confirmedPlan.assignments[0].toDate, "2027-01-16");
    assert.equal(confirmedPlan.assignments[0].originalScheduledDate, "2027-01-06");
  });

  it("resolves Asia/Kolkata dates accurately across UTC midnight boundaries", () => {
    const utcMoment = new Date("2027-01-01T19:00:00Z");
    assert.equal(getTodayInTimeZone("Asia/Kolkata", utcMoment), "2027-01-02");
  });
});

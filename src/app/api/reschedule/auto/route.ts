import { NextResponse } from "next/server";
import { planWeekendRescheduling } from "@/lib/domain/rescheduler";
import {
  DEFAULT_TIMEZONE,
  getDayOfWeekName,
  getTodayInTimeZone,
} from "@/lib/domain/timezone";
import { autoRescheduleSchema } from "@/lib/domain/validation";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";
import { TaskRecord, TaskReschedulingHistory } from "@/lib/types/database";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const raw = await request.json().catch(() => ({}));
  const parsed = autoRescheduleSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const [profileRes, settingsRes, tasksRes, historyRes] = await Promise.all([
    supabase.from("user_profiles").select("timezone").eq("user_id", user.id).single(),
    supabase
      .from("user_settings")
      .select("saturday_capacity_minutes, sunday_capacity_minutes")
      .eq("user_id", user.id)
      .single(),
    supabase.from("tasks").select("*").eq("user_id", user.id),
    supabase.from("task_rescheduling_history").select("*").eq("user_id", user.id),
  ]);

  if (tasksRes.error) {
    return NextResponse.json({ error: tasksRes.error.message }, { status: 500 });
  }

  const tz = profileRes.data?.timezone || DEFAULT_TIMEZONE;
  const referenceDate = parsed.data.referenceDate ?? getTodayInTimeZone(tz);
  const satCap = settingsRes.data?.saturday_capacity_minutes ?? 240;
  const sunCap = settingsRes.data?.sunday_capacity_minutes ?? 240;

  const tasks = (tasksRes.data ?? []) as TaskRecord[];
  const history = (historyRes.data ?? []) as TaskReschedulingHistory[];

  const plan = planWeekendRescheduling({
    tasks,
    history,
    referenceDate,
    saturdayCapacityMinutes: satCap,
    sundayCapacityMinutes: sunCap,
    taskIdsFilter: parsed.data.taskIds,
    reason: parsed.data.reason,
    allowNextWeekAfterSunday: parsed.data.allowNextWeekAfterSunday ?? false,
  });

  if (plan.assignments.length === 0) {
    return NextResponse.json({
      ok: true,
      appliedCount: 0,
      plan,
      message:
        plan.overflowTasks.length > 0
          ? "Weekend capacity is full. Please assign overflow tasks manually."
          : plan.postSundayTasks.length > 0
          ? "Tasks from a past weekend need your decision to move to next week."
          : "No eligible overdue weekday tasks to reschedule.",
    });
  }

  // Persist assignments transactionally per task without changing original_scheduled_date or completion history
  const taskById = new Map(tasks.map((t) => [t.id, t]));
  let appliedCount = 0;

  for (const assignment of plan.assignments) {
    const originalTask = taskById.get(assignment.taskId);
    if (!originalTask) continue;

    const { error: historyErr } = await supabase
      .from("task_rescheduling_history")
      .insert({
        user_id: user.id,
        task_id: assignment.taskId,
        from_date: assignment.fromDate,
        to_date: assignment.toDate,
        reason: assignment.reason,
        rescheduled_by: "auto",
        weekend_key: assignment.weekendKey,
      });

    // Skip if unique constraint prevented duplicate rescheduling
    if (historyErr) {
      continue;
    }

    const { error: taskUpdateErr } = await supabase
      .from("tasks")
      .update({
        scheduled_date: assignment.toDate,
        day_of_week: getDayOfWeekName(assignment.toDate),
        status: "rescheduled",
        is_rescheduled: true,
        reschedule_count: originalTask.reschedule_count + 1,
        last_rescheduled_weekend: assignment.weekendKey,
      })
      .eq("id", assignment.taskId)
      .eq("user_id", user.id);

    if (!taskUpdateErr) {
      appliedCount += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    appliedCount,
    plan,
    message: `Rescheduled ${appliedCount} task(s) to ${plan.targetWeekend.saturday} / ${plan.targetWeekend.sunday}.`,
  });
}

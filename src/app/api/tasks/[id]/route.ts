import { NextResponse } from "next/server";
import { updateTaskSchema } from "@/lib/domain/validation";
import {
  DEFAULT_TIMEZONE,
  getDayOfWeekName,
  getTodayInTimeZone,
  getWeekBounds,
} from "@/lib/domain/timezone";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";
import { TaskRecord } from "@/lib/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  const raw = await request.json().catch(() => null);
  const parsed = updateTaskSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data: existingData, error: fetchErr } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchErr || !existingData) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const existing = existingData as TaskRecord;
  const input = parsed.data;

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("timezone")
    .eq("user_id", user.id)
    .maybeSingle();

  const tz = profile?.timezone || DEFAULT_TIMEZONE;
  const todayDate = getTodayInTimeZone(tz);

  const updates: Record<string, unknown> = {};
  if (input.title !== undefined) updates.title = input.title;
  if (input.description !== undefined) updates.description = input.description;
  if (input.topic !== undefined) updates.topic = input.topic;
  if (input.category !== undefined) updates.category = input.category;
  if (input.estimated_minutes !== undefined)
    updates.estimated_minutes = input.estimated_minutes;
  if (input.actual_minutes !== undefined)
    updates.actual_minutes = input.actual_minutes;
  if (input.priority !== undefined) updates.priority = input.priority;
  if (input.notes !== undefined) updates.notes = input.notes;

  // Handle status transitions & completion history
  const nextStatus =
    input.action === "complete"
      ? "completed"
      : input.action === "start"
      ? "in_progress"
      : input.action === "reopen"
      ? existing.is_rescheduled
        ? "rescheduled"
        : "not_started"
      : input.status;

  if (nextStatus !== undefined) {
    updates.status = nextStatus;
    if (nextStatus === "completed" && existing.status !== "completed") {
      updates.completed_at = new Date().toISOString();
      if (existing.actual_minutes === 0 && input.actual_minutes === undefined) {
        updates.actual_minutes = input.estimated_minutes ?? existing.estimated_minutes;
      }
      await supabase.from("task_completion_history").insert({
        user_id: user.id,
        task_id: existing.id,
        event_type: "completed",
        completed_on_date: todayDate,
        was_rescheduled: existing.is_rescheduled,
        minutes_logged:
          input.actual_minutes ??
          (existing.actual_minutes > 0
            ? existing.actual_minutes
            : input.estimated_minutes ?? existing.estimated_minutes),
      });
    } else if (nextStatus === "in_progress" && existing.status !== "in_progress") {
      updates.completed_at = null;
      await supabase.from("task_completion_history").insert({
        user_id: user.id,
        task_id: existing.id,
        event_type: "in_progress",
        completed_on_date: todayDate,
        was_rescheduled: existing.is_rescheduled,
        minutes_logged: 0,
      });
    } else if (nextStatus !== "completed" && existing.status === "completed") {
      updates.completed_at = null;
      await supabase.from("task_completion_history").insert({
        user_id: user.id,
        task_id: existing.id,
        event_type: "reopened",
        completed_on_date: todayDate,
        was_rescheduled: existing.is_rescheduled,
        minutes_logged: 0,
      });
    }
  }

  // Handle manual move / date change while preserving original_scheduled_date
  if (input.scheduled_date && input.scheduled_date !== existing.scheduled_date) {
    updates.scheduled_date = input.scheduled_date;
    updates.day_of_week = getDayOfWeekName(input.scheduled_date);
    updates.is_rescheduled = true;
    updates.reschedule_count = existing.reschedule_count + 1;
    if ((nextStatus ?? existing.status) !== "completed") {
      updates.status = "rescheduled";
    }
    const targetWeek = getWeekBounds(input.scheduled_date);
    const weekendKey = `${targetWeek.saturday}_${targetWeek.sunday}`;
    updates.last_rescheduled_weekend = weekendKey;

    await supabase.from("task_rescheduling_history").upsert(
      {
        user_id: user.id,
        task_id: existing.id,
        from_date: existing.scheduled_date,
        to_date: input.scheduled_date,
        reason: input.reschedule_reason || "Manually rescheduled",
        rescheduled_by: "manual",
        weekend_key: weekendKey,
      },
      { onConflict: "task_id,from_date,to_date", ignoreDuplicates: true }
    );
  }

  const { data: updated, error: updateErr } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", existing.id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({ task: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  const { data: existing } = await supabase
    .from("tasks")
    .select("id, is_custom")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  if (!existing.is_custom) {
    return NextResponse.json(
      { error: "Only custom tasks can be deleted. Built-in tasks can be rescheduled or edited." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id });
}

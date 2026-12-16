import { NextResponse } from "next/server";
import { updateSettingsSchema } from "@/lib/domain/validation";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const raw = await request.json().catch(() => null);
  const parsed = updateSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const profileUpdates: Record<string, unknown> = {};
  if (input.daily_study_target_minutes !== undefined)
    profileUpdates.daily_study_target_minutes = input.daily_study_target_minutes;
  if (input.weekly_study_target_minutes !== undefined)
    profileUpdates.weekly_study_target_minutes = input.weekly_study_target_minutes;
  if (input.timezone !== undefined) profileUpdates.timezone = input.timezone;
  if (input.interests !== undefined) profileUpdates.interests = input.interests;

  const settingsUpdates: Record<string, unknown> = {};
  if (input.theme !== undefined) settingsUpdates.theme = input.theme;
  if (input.saturday_capacity_minutes !== undefined)
    settingsUpdates.saturday_capacity_minutes = input.saturday_capacity_minutes;
  if (input.sunday_capacity_minutes !== undefined)
    settingsUpdates.sunday_capacity_minutes = input.sunday_capacity_minutes;
  if (input.weekly_goal_tasks !== undefined)
    settingsUpdates.weekly_goal_tasks = input.weekly_goal_tasks;
  if (input.daily_reminder_enabled !== undefined)
    settingsUpdates.daily_reminder_enabled = input.daily_reminder_enabled;
  if (input.daily_reminder_time !== undefined)
    settingsUpdates.daily_reminder_time = input.daily_reminder_time;
  if (input.weekend_recovery_alerts !== undefined)
    settingsUpdates.weekend_recovery_alerts = input.weekend_recovery_alerts;
  if (input.auto_reschedule_prompt !== undefined)
    settingsUpdates.auto_reschedule_prompt = input.auto_reschedule_prompt;

  if (Object.keys(profileUpdates).length > 0) {
    const { error } = await supabase
      .from("user_profiles")
      .update(profileUpdates)
      .eq("user_id", user.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (Object.keys(settingsUpdates).length > 0) {
    const { error } = await supabase
      .from("user_settings")
      .update(settingsUpdates)
      .eq("user_id", user.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

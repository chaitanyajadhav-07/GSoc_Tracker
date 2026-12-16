import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  PREPARATION_PHASES,
  generatePreparationSchedule,
} from "@/lib/domain/curriculum";
import { DEFAULT_TIMEZONE, getTodayInTimeZone } from "@/lib/domain/timezone";
import {
  PreparationPhase,
  StudySession,
  TaskCompletionHistory,
  TaskRecord,
  TaskReschedulingHistory,
  UserProfile,
  UserSettings,
  WorkspaceSnapshot,
} from "@/lib/types/database";

export async function ensureUserBaselineRecords(
  supabase: SupabaseClient,
  user: User
) {
  const { data: existingProfile, error: checkErr } = await supabase
    .from("user_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (checkErr) {
    throw new Error(`Failed to query user_profiles: ${checkErr.message}`);
  }

  if (!existingProfile) {
    const { error: userErr } = await supabase.from("users").upsert(
      {
        id: user.id,
        email: user.email ?? "",
        full_name: (user.user_metadata?.full_name as string | undefined) ?? "",
      },
      { onConflict: "id" }
    );
    if (userErr) {
      throw new Error(`Failed to provision user record: ${userErr.message}`);
    }

    const { error: profileInsertErr } = await supabase.from("user_profiles").upsert(
      { user_id: user.id },
      { onConflict: "user_id", ignoreDuplicates: true }
    );
    if (profileInsertErr) {
      throw new Error(`Failed to provision user_profiles: ${profileInsertErr.message}`);
    }
  }

  const { data: existingSettings, error: settingsCheckErr } = await supabase
    .from("user_settings")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (settingsCheckErr) {
    throw new Error(`Failed to query user_settings: ${settingsCheckErr.message}`);
  }

  if (!existingSettings) {
    const { error: settingsInsertErr } = await supabase.from("user_settings").upsert(
      { user_id: user.id },
      { onConflict: "user_id", ignoreDuplicates: true }
    );
    if (settingsInsertErr) {
      throw new Error(`Failed to provision user_settings: ${settingsInsertErr.message}`);
    }
  }
}

export async function seedPreparationScheduleForUser(
  supabase: SupabaseClient,
  userId: string,
  options?: { resetExisting?: boolean }
) {
  if (options?.resetExisting) {
    // Delete tasks, history, sessions, and phases for a clean reset
    await supabase.from("task_completion_history").delete().eq("user_id", userId);
    await supabase.from("task_rescheduling_history").delete().eq("user_id", userId);
    await supabase.from("study_sessions").delete().eq("user_id", userId);
    await supabase.from("tasks").delete().eq("user_id", userId);
    await supabase.from("preparation_phases").delete().eq("user_id", userId);
  }

  // Upsert phases 1-5
  const phaseRows = PREPARATION_PHASES.map((phase) => ({
    user_id: userId,
    phase_number: phase.phase_number,
    name: phase.name,
    description: phase.description,
    start_date: phase.start_date,
    end_date: phase.end_date,
  }));

  const { data: upsertedPhases, error: phaseError } = await supabase
    .from("preparation_phases")
    .upsert(phaseRows, { onConflict: "user_id,phase_number" })
    .select("*");

  if (phaseError) {
    throw new Error(`Failed to initialize preparation phases: ${phaseError.message}`);
  }

  const phaseIdByNumber = new Map<number, string>();
  for (const p of (upsertedPhases ?? []) as PreparationPhase[]) {
    phaseIdByNumber.set(p.phase_number, p.id);
  }

  const templates = generatePreparationSchedule();
  const taskRows = templates.map((t) => ({
    user_id: userId,
    phase_id: phaseIdByNumber.get(t.phase_number) ?? null,
    seed_key: t.seed_key,
    title: t.title,
    description: t.description,
    topic: t.topic,
    category: t.category,
    scheduled_date: t.scheduled_date,
    original_scheduled_date: t.original_scheduled_date,
    day_of_week: t.day_of_week,
    estimated_minutes: t.estimated_minutes,
    priority: t.priority,
    status: "not_started",
    is_custom: false,
    is_rescheduled: false,
    reschedule_count: 0,
  }));

  // Insert in chunks to keep payload crisp
  const CHUNK_SIZE = 100;
  for (let i = 0; i < taskRows.length; i += CHUNK_SIZE) {
    const chunk = taskRows.slice(i, i + CHUNK_SIZE);
    const { error: taskError } = await supabase
      .from("tasks")
      .upsert(chunk, { onConflict: "user_id,seed_key", ignoreDuplicates: true });
    if (taskError) {
      throw new Error(`Failed to seed preparation tasks: ${taskError.message}`);
    }
  }

  const { error: initErr } = await supabase
    .from("user_profiles")
    .update({ schedule_initialized: true })
    .eq("user_id", userId);
  if (initErr) {
    throw new Error(`Failed to mark schedule initialized: ${initErr.message}`);
  }
}

export async function loadWorkspaceSnapshot(
  supabase: SupabaseClient,
  user: User
): Promise<WorkspaceSnapshot> {
  await ensureUserBaselineRecords(supabase, user);

  const { data: profileData, error: profileErr } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (profileErr || !profileData) {
    throw new Error(profileErr?.message ?? "Could not load user profile");
  }
  const profile = profileData as UserProfile;

  // Auto-seed the 89-day GSoC 2027 schedule on first login
  if (!profile.schedule_initialized) {
    await seedPreparationScheduleForUser(supabase, user.id);
    profile.schedule_initialized = true;
  }

  const [
    settingsRes,
    phasesRes,
    tasksRes,
    completionRes,
    rescheduleRes,
    sessionsRes,
  ] = await Promise.all([
    supabase.from("user_settings").select("*").eq("user_id", user.id).single(),
    supabase
      .from("preparation_phases")
      .select("*")
      .eq("user_id", user.id)
      .order("phase_number", { ascending: true }),
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("scheduled_date", { ascending: true }),
    supabase
      .from("task_completion_history")
      .select("*")
      .eq("user_id", user.id)
      .order("recorded_at", { ascending: false }),
    supabase
      .from("task_rescheduling_history")
      .select("*")
      .eq("user_id", user.id)
      .order("rescheduled_at", { ascending: false }),
    supabase
      .from("study_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false }),
  ]);

  if (settingsRes.error || !settingsRes.data) {
    throw new Error(settingsRes.error?.message ?? "Failed to load user settings");
  }

  const tz = profile.timezone || DEFAULT_TIMEZONE;
  const todayDate = getTodayInTimeZone(tz);

  return {
    profile,
    settings: settingsRes.data as UserSettings,
    phases: (phasesRes.data ?? []) as PreparationPhase[],
    tasks: (tasksRes.data ?? []) as TaskRecord[],
    completionHistory: (completionRes.data ?? []) as TaskCompletionHistory[],
    reschedulingHistory: (rescheduleRes.data ?? []) as TaskReschedulingHistory[],
    studySessions: (sessionsRes.data ?? []) as StudySession[],
    todayDate,
  };
}

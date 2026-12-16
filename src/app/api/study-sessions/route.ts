import { NextResponse } from "next/server";
import { studySessionSchema } from "@/lib/domain/validation";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const raw = await request.json().catch(() => null);
  const parsed = studySessionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const { data: session, error } = await supabase
    .from("study_sessions")
    .insert({
      user_id: user.id,
      task_id: input.task_id ?? null,
      started_at: input.started_at,
      ended_at: input.ended_at,
      duration_minutes: input.duration_minutes,
      session_date: input.session_date,
      notes: input.notes ?? "",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (input.task_id) {
    const { data: task } = await supabase
      .from("tasks")
      .select("actual_minutes")
      .eq("id", input.task_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (task) {
      await supabase
        .from("tasks")
        .update({
          actual_minutes: (task.actual_minutes ?? 0) + input.duration_minutes,
        })
        .eq("id", input.task_id)
        .eq("user_id", user.id);
    }
  }

  return NextResponse.json({ session }, { status: 201 });
}

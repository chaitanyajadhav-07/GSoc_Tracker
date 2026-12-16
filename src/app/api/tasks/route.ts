import { NextResponse } from "next/server";
import { createTaskSchema } from "@/lib/domain/validation";
import { getDayOfWeekName } from "@/lib/domain/timezone";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("scheduled_date", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ tasks: data ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuthenticatedClient();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const raw = await request.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation error", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const dayOfWeek = getDayOfWeekName(input.scheduled_date);

  // Match phase covering scheduled_date if one exists
  const { data: phaseMatch } = await supabase
    .from("preparation_phases")
    .select("id")
    .eq("user_id", user.id)
    .lte("start_date", input.scheduled_date)
    .gte("end_date", input.scheduled_date)
    .maybeSingle();

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      phase_id: phaseMatch?.id ?? null,
      title: input.title,
      description: input.description,
      topic: input.topic,
      category: input.category,
      scheduled_date: input.scheduled_date,
      original_scheduled_date: input.scheduled_date,
      day_of_week: dayOfWeek,
      estimated_minutes: input.estimated_minutes,
      priority: input.priority,
      status: input.status,
      is_custom: true,
      notes: input.notes ?? "",
      completed_at: input.status === "completed" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (data && input.status === "completed") {
    await supabase.from("task_completion_history").insert({
      user_id: user.id,
      task_id: data.id,
      event_type: "completed",
      completed_on_date: input.scheduled_date,
      was_rescheduled: false,
      minutes_logged: input.estimated_minutes,
    });
  }

  return NextResponse.json({ task: data }, { status: 201 });
}

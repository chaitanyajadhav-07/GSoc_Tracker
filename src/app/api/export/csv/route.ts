import { NextResponse } from "next/server";
import { buildProgressCsv } from "@/lib/domain/analytics";
import { requireAuthenticatedClient } from "@/lib/server/api-helpers";
import { TaskRecord } from "@/lib/types/database";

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

  const csv = buildProgressCsv((data ?? []) as TaskRecord[]);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gsoc-2027-preparation-progress.csv"',
    },
  });
}
